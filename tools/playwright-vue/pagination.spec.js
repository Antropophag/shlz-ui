import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-pagination.json",
    import.meta.url,
  ),
);
const expectedOccurrenceCount = manifest.occurrences.length;
const expectedLiveConsumerCount = manifest.occurrences.filter(
  ({ kind }) => kind === "live-consumer",
).length;
const root = (page) => page.locator(manifest.rootSelector);
const configure = (page, next) =>
  page.evaluate((value) => window.paginationConsumer.configure(value), next);
const read = (page) => page.evaluate(() => window.paginationConsumer.read());

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrates one named native-link navigation with exact current semantics", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(census.occurrences).toHaveLength(expectedOccurrenceCount);
  expect(
    await page.evaluate(
      () => window.serverPaginations.filter((node) => node.isConnected).length,
    ),
  ).toBe(expectedLiveConsumerCount);
  await expect(root(page)).toHaveAccessibleName("Search result pages");
  await expect(root(page).locator('[aria-current="page"]')).toHaveCount(1);
  await expect(root(page).locator('[aria-current="page"]')).toHaveText("6");
  await expect(root(page).locator('[aria-hidden="true"]')).toHaveCount(4);
  await expect(root(page).locator("svg use").first()).toHaveAttribute(
    "href",
    /sprite\.svg#shlz-icon-arrow-left-md$/,
  );
});

test("reactively replaces first, middle and last application-owned windows", async ({
  page,
}) => {
  await configure(page, { window: "first" });
  await expect(root(page).locator('[aria-current="page"]')).toHaveText("1");
  await expect(
    root(page).locator("li").first().locator(":scope > span"),
  ).toHaveAttribute("aria-disabled", "true");
  await expect(
    root(page).getByRole("link", { name: "Previous page" }),
  ).toHaveCount(0);
  await configure(page, { window: "last" });
  await expect(root(page).locator('[aria-current="page"]')).toHaveText("42");
  await expect(
    root(page).locator("li").last().locator(":scope > span"),
  ).toHaveAttribute("aria-disabled", "true");
  await configure(page, { window: "middle" });
  await expect(root(page).locator('[aria-current="page"]')).toHaveText("6");
  await expect(root(page).getByRole("link")).toHaveCount(7);
});

test("preserves native Tab, Enter, normal and modifier navigation observation", async ({
  page,
}) => {
  const previous = root(page).getByRole("link", { name: "Previous page" });
  await page.locator("body").focus();
  let reachedPrevious = false;
  for (let step = 0; step < 100; step++) {
    await page.keyboard.press("Tab");
    reachedPrevious = await previous.evaluate(
      (node) => node === document.activeElement,
    );
    if (reachedPrevious) break;
  }
  expect(reachedPrevious).toBe(true);
  await expect(previous).toHaveCSS("outline-style", "solid");
  await expect(previous).toHaveCSS("outline-width", "2px");
  await expect(previous).toHaveCSS("outline-color", "rgb(37, 61, 152)");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#results-page-5$/);
  const pageSeven = root(page).getByRole("link", { name: "7", exact: true });
  await pageSeven.click();
  await expect(page).toHaveURL(/#results-page-7$/);
  await pageSeven.dispatchEvent("click", { metaKey: true, ctrlKey: true });
  expect(await read(page)).toMatchObject({
    navigations: [
      { kind: "previous", href: "#results-page-5", defaultPrevented: false },
      {
        kind: "page",
        value: 7,
        href: "#results-page-7",
        defaultPrevented: false,
      },
      {
        kind: "page",
        value: 7,
        ctrlKey: true,
        metaKey: true,
        defaultPrevented: false,
      },
    ],
  });
});

test("allows deliberate interception and removes listeners across remount", async ({
  page,
}) => {
  await configure(page, { cancel: true });
  await root(page).getByRole("link", { name: "5", exact: true }).click();
  await expect(page).not.toHaveURL(/#results-page-5$/);
  expect((await read(page)).navigations.at(-1)).toMatchObject({
    kind: "page",
    value: 5,
    defaultPrevented: true,
  });
  await page.evaluate(() => window.paginationConsumer.toggle());
  await expect(root(page)).toHaveCount(0);
  await page.evaluate(() => window.paginationConsumer.toggle());
  await root(page).getByRole("link", { name: "7", exact: true }).click();
  expect((await read(page)).navigations).toHaveLength(2);
  await configure(page, { window: "first" });
  const unavailable = root(page).locator("li").first();
  await expect(unavailable.locator("a")).toHaveCount(0);
  await expect(unavailable).toContainText("Previous page unavailable");
});

test("uses source-backed 40px states and wraps whole items at 240px", async ({
  page,
}) => {
  const pagination = root(page);
  await configure(page, { cancel: true });
  for (const name of ["7", "Previous page", "Next page"]) {
    const link = pagination.getByRole("link", { name, exact: true });
    await page.mouse.move(0, 0);
    await expect(link).toHaveCSS("color", "rgb(147, 156, 165)");
    await link.hover();
    await expect(link).toHaveCSS("color", "rgb(37, 61, 152)");
    await expect(link).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(link).toHaveCSS("border-color", "rgb(209, 216, 223)");
    await page.mouse.down();
    try {
      await expect(link).toHaveCSS("background-color", "rgb(223, 226, 240)");
      await expect(link).toHaveCSS("border-color", "rgb(223, 226, 240)");
      await expect(link).toHaveCSS("color", "rgb(37, 61, 152)");
    } finally {
      await page.mouse.up();
    }
  }
  const items = pagination.locator(".shlz-pagination__item");
  for (const item of await items.all()) {
    const box = await item.boundingBox();
    expect(box.height).toBe(40);
    expect(box.width).toBeGreaterThanOrEqual(40);
  }
  await expect(pagination.locator('[aria-current="page"]')).toHaveCSS(
    "background-color",
    "rgb(223, 226, 240)",
  );
  await expect(
    pagination.locator(".shlz-pagination__item--ellipsis").first(),
  ).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
  await configure(page, { window: "first" });
  await expect(
    pagination.locator(".shlz-pagination__item--disabled"),
  ).toHaveCSS("color", "rgb(238, 240, 244)");
  const layout = await pagination.locator("ul").evaluate((node) => {
    const boxes = [...node.children].map((child) =>
      child.getBoundingClientRect(),
    );
    return {
      clientWidth: node.clientWidth,
      scrollWidth: node.scrollWidth,
      rows: new Set(boxes.map((box) => box.y)).size,
      whole: boxes.every(
        (box) =>
          box.x >= node.getBoundingClientRect().x &&
          box.right <= node.getBoundingClientRect().right,
      ),
    };
  });
  expect(layout).toMatchObject({
    clientWidth: 240,
    scrollWidth: 240,
    whole: true,
  });
  expect(layout.rows).toBeGreaterThan(1);
});
