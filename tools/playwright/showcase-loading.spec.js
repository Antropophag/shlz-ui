import { expect, test } from "@playwright/test";
import { canonicalIconNames } from "@shlz/icons";
import { inspectComponentOccurrences } from "./component-audit.js";

test("keeps the root shell usable without requesting deferred source evidence", async ({
  page,
}) => {
  const requests = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Components and foundations" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Components and foundations" }),
  ).toBeVisible();
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect(
    page.locator(
      '[data-component-audit-id="sidebar-application-shell-showcase"]',
    ),
  ).toHaveCount(1);
  await expect(page.locator("[data-showcase-loader]")).not.toHaveAttribute(
    "aria-busy",
    "true",
  );
  expect(requests.filter((url) => url.endsWith(".svg"))).toEqual([]);
  expect(
    requests.some(
      (url) =>
        url.endsWith("/src/main.js") ||
        (url.includes("main-") && url.endsWith(".js")),
    ),
  ).toBe(false);
});

test("lazy fidelity images stay outside the documentation bundle", async ({
  page,
}) => {
  await page.goto("/#button");
  const images = page.locator('#fidelity img[loading="lazy"]');
  await expect(images.first()).toBeAttached();
  const sources = await images.evaluateAll((items) =>
    items.map((item) => item.src),
  );
  expect(sources.filter((src) => !/^https?:/.test(src))).toHaveLength(0);
  await page.locator(".shlz-verification-harness > summary").click();
  await images.first().scrollIntoViewIfNeeded();
  await images.first().evaluate((image) => image.decode());
});

test("loads a direct hash and shares concurrent work", async ({ page }) => {
  await page.goto("/");
  const shared = await page.evaluate(() => {
    const first = window.__shlzShowcaseLoader.load();
    const second = window.__shlzShowcaseLoader.load();
    return first === second;
  });
  expect(shared).toBe(true);
  await expect(page.locator("#input")).toHaveCount(1);
  await expect(page.locator("#implementation")).toBeVisible();

  await page.goto("/#file-upload-demo");
  await expect(page.locator("#file-upload-demo")).toBeVisible();
  await expect(page).toHaveURL(/#file-upload-demo$/);
});

test("component inventory joins an existing deferred Showcase load", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => {
    window.__SHLZ_SHOWCASE_IMPORT__ = () =>
      new Promise((resolve) => {
        window.releaseShowcaseImport = () => {
          const occurrence = document.createElement("div");
          occurrence.dataset.componentAuditId = "deferred-showcase-fixture";
          occurrence.dataset.deferredShowcaseFixture = "";
          document.body.append(occurrence);
          resolve();
        };
      });
    void window.__shlzShowcaseLoader.load();
  });

  const inventoryPromise = inspectComponentOccurrences(page, {
    occurrences: [{ id: "deferred-showcase-fixture" }],
    rootSelector: "[data-deferred-showcase-fixture]",
    legacySelectors: [],
    diagnosticBoundaries: [],
  });
  await page.evaluate(() => window.releaseShowcaseImport());

  await expect(inventoryPromise).resolves.toMatchObject({
    occurrences: ["deferred-showcase-fixture"],
  });
});

test("Icons is a searchable direct destination with the complete catalog", async ({
  page,
}) => {
  await page.goto("/");
  const iconsLink = page.getByRole("link", { name: "Icons", exact: true });
  await expect(iconsLink).toBeVisible();
  await page.getByRole("searchbox").fill("Icons");
  await expect(iconsLink).toBeVisible();
  await iconsLink.click();
  await expect(page).toHaveURL(/#icons$/);
  await expect(page.locator("#icons")).toBeVisible();
  const cards = page.locator("#icons .shlz-icon-card");
  const relatedNames = page.locator("#icons [data-icon-related-name]");
  await expect
    .poll(async () => (await cards.count()) + (await relatedNames.count()))
    .toBe(canonicalIconNames.length);
  expect(await cards.count()).toBeLessThan(canonicalIconNames.length);

  await page.goto("/#icons");
  await expect(page.locator("#icons")).toBeVisible();
  await expect(
    page.locator('[data-shlz-docs-link][href="#icons"]'),
  ).toHaveAttribute("aria-current", "location");
});

test("preserves navigation focus while loading and responds to hash changes", async ({
  page,
}) => {
  await page.goto("/");
  const inputLink = page.getByRole("link", { name: "Input", exact: true });
  const shellBefore = await page
    .locator("[data-shlz-docs-shell]")
    .evaluate((element) => ({
      x: element.getBoundingClientRect().x,
      y: element.getBoundingClientRect().y + window.scrollY,
      width: element.getBoundingClientRect().width,
    }));
  const headerBefore = await page.locator(".shlz-hero").boundingBox();
  await inputLink.focus();
  await inputLink.click();
  await expect(page.locator("#input")).toHaveCount(1);
  await expect(
    page.locator('[data-shlz-docs-link][href="#input"]'),
  ).toBeFocused();
  const shellAfter = await page
    .locator(".shlz-docs-shell")
    .evaluate((element) => ({
      x: element.getBoundingClientRect().x,
      y: element.getBoundingClientRect().y + window.scrollY,
      width: element.getBoundingClientRect().width,
    }));
  const headerAfter = await page.locator(".shlz-hero").boundingBox();
  expect(shellAfter).toEqual(shellBefore);
  expect(headerAfter?.x).toBeCloseTo(headerBefore?.x ?? 0, 0);
  expect(headerAfter?.width).toBeCloseTo(headerBefore?.width ?? 0, 0);
  expect(headerAfter?.height).toBeCloseTo(headerBefore?.height ?? 0, 0);

  await page.goto("/");
  await page.evaluate(() => {
    window.location.hash = "composer-demo";
  });
  await expect(page.locator("#composer-demo")).toBeVisible();
  await page.locator("[data-shlz-shell-search]").fill("Button");
  await expect(
    page.getByRole("link", { name: "Button", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Composer / Rich Text Toolbar" }),
  ).toBeHidden();
});

test("pending navigation keeps the latest keyboard focus", async ({ page }) => {
  const chunk = /\/main-[^/]+\.js$/;
  const gate = Promise.withResolvers();
  await page.route(chunk, async (route) => {
    await gate.promise;
    await route.continue();
  });
  await page.goto("/");
  const requested = page.waitForRequest(chunk);
  await page.getByRole("link", { name: "Input", exact: true }).press("Enter");
  await requested;
  const search = page.locator("[data-shlz-shell-search]");
  await search.fill("Composer");
  gate.resolve();
  await expect(page.locator("#input")).toHaveCount(1);
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("Composer");
});

test("reports a deferred import failure and retries without losing the hash", async ({
  page,
}) => {
  await page.addInitScript(() => {
    let failed = false;
    window.__SHLZ_SHOWCASE_IMPORT__ = () => {
      if (failed) return null;
      failed = true;
      return Promise.reject(new Error("synthetic deferred failure"));
    };
  });
  await page.goto("/");
  await page.getByRole("link", { name: "Input" }).click();
  await expect(
    page.getByText("Component documentation could not be loaded."),
  ).toBeVisible();
  await expect(page).toHaveURL(/#input$/);
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.locator("#input")).toHaveCount(1);
  await expect(page.locator("#implementation")).toBeVisible();
  await expect(page.locator("#input")).toHaveCount(1);
});

test("search filters the eager index and a result loads its documentation", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("searchbox").fill("Composer");
  await expect(
    page.getByRole("link", { name: "Composer / Rich Text Toolbar" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Button", exact: true }),
  ).toBeHidden();
  await page
    .getByRole("link", { name: "Composer / Rich Text Toolbar" })
    .click();
  await expect(page.locator("#composer-demo")).toBeVisible();
  const search = page.locator("[data-shlz-shell-search]");
  await expect(search).toHaveValue("Composer");
  const button = page.locator('[data-shlz-docs-link][href="#button"]');
  await expect(button).toBeHidden();
  await search.clear();
  await expect(button).toBeVisible();
});

test("the visible typography selection survives loading and reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Fira Sans").check();
  await page.getByRole("link", { name: "Input", exact: true }).click();
  await expect(page.locator("#input")).toHaveCount(1);
  await expect(page.getByLabel("Fira Sans")).toBeChecked();
  await page.goto("/?fresh");
  await expect(page.getByLabel("Fira Sans")).toBeChecked();
  await expect(page.locator("body")).toHaveCSS("font-family", /Fira Sans/);
  await page.getByRole("link", { name: "Input", exact: true }).click();
  await expect(page.locator("#input")).toHaveCount(1);
  await page.getByLabel("Golos Text").check();
  await page.reload();
  await expect(page.locator("#input")).toHaveCount(1);
  await expect(page.getByLabel("Golos Text")).toBeChecked();
  await expect(page.locator("body")).toHaveCSS("font-family", /Golos Text/);
});

test("initial and loaded states remain contained at narrow enlarged text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 200%; }" });
  await expect(page.locator("[data-showcase-loader]")).toBeVisible();
  expect(
    await page
      .locator("[data-showcase-loader]")
      .evaluate(
        (element) => element.getBoundingClientRect().right <= window.innerWidth,
      ),
  ).toBe(true);

  await page.getByRole("link", { name: "Input", exact: true }).click();
  await expect(page.locator("#input-demo")).toBeVisible();
  expect(
    await page
      .locator("#input-demo")
      .evaluate(
        (element) => element.getBoundingClientRect().right <= window.innerWidth,
      ),
  ).toBe(true);
});

test("focused shell and progressive states have visual evidence", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(page).toHaveScreenshot("showcase-loading-shell.png", {
    animations: "disabled",
  });

  await page.evaluate(() => {
    window.__SHLZ_SHOWCASE_IMPORT__ = () => new Promise(() => {});
  });
  await page.getByRole("link", { name: "Input", exact: true }).click();
  await expect(page.locator("[data-showcase-loader]")).toHaveScreenshot(
    "showcase-loading-progress.png",
  );

  await page.goto("/");
  await page.evaluate(() => {
    window.__SHLZ_SHOWCASE_IMPORT__ = () =>
      Promise.reject(new Error("visual failure"));
  });
  await page.getByRole("link", { name: "Input", exact: true }).click();
  await expect(page.locator("[data-showcase-loader]")).toHaveScreenshot(
    "showcase-loading-error.png",
  );

  await page.goto("/?full=1#input");
  await expect(page.locator("#input-demo")).toHaveScreenshot(
    "showcase-loading-loaded-input.png",
    { animations: "disabled" },
  );
});
