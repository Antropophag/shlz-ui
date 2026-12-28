import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-empty-state.json",
    import.meta.url,
  ),
);
const configure = (page, next) =>
  page.evaluate((value) => window.emptyState.configure(value), next);
const results = (page) => page.locator("#vue-empty-results");

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("server roots hydrate in place with semantic optional regions", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(
    await page.evaluate(
      () => window.serverEmptyStates.filter((node) => node.isConnected).length,
    ),
  ).toBe(census.occurrences.length);
  const named = page.locator('[data-empty-state-variant="basic"]');
  expect(
    await named.evaluate((node) => window.serverEmptyStates.includes(node)),
  ).toBe(true);
  await expect(named.getByRole("img")).toHaveCount(1);
  await expect(named.getByRole("img")).toHaveAccessibleName("Пустая папка");

  const root = results(page);
  await expect(root.locator("h3")).toHaveText(/документы пока не найдены/);
  await expect(root.locator("p")).toHaveCount(1);
  await expect(root.locator(".shlz-empty-state__visual")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  await expect(root).not.toHaveAttribute("role");
  await expect(root).not.toHaveAttribute("aria-live");

  await configure(page, {
    variant: "simple",
    headingLevel: 4,
    description: "",
    visualLabel: "  Пустой архив  ",
  });
  await expect(root).toHaveClass(/shlz-empty-state--simple/);
  await expect(root.locator("h4")).toHaveCount(1);
  await expect(root.locator("p")).toHaveCount(0);
  await expect(root.getByRole("img", { name: "Пустой архив" })).toHaveCount(1);
  await expect(root.getByRole("img")).toHaveCount(1);
});

test("application controls mount and one nested native action activation", async ({
  page,
}) => {
  const serverRoot = await page.evaluate(() =>
    window.serverEmptyStates.find((node) => node.id === "vue-empty-results"),
  );
  expect(serverRoot).toBeTruthy();
  expect(
    await page.evaluate(
      () =>
        window.serverEmptyStates.find(
          (node) => node.id === "vue-empty-results",
        ) === document.querySelector("#vue-empty-results"),
    ),
  ).toBe(true);
  await results(page).getByRole("button", { name: "Сбросить условия" }).click();
  expect(await page.evaluate(() => window.emptyState.read().actions)).toBe(1);
  await configure(page, { retry: true });
  await expect(
    results(page).getByRole("button", { name: "Сбросить условия" }),
  ).toHaveCount(0);
  const retry = results(page).getByRole("button", { name: "Повторить поиск" });
  await expect(retry).toBeVisible();
  await retry.press("Enter");
  expect(
    await page.evaluate(() => {
      const { actions, retries } = window.emptyState.read();
      return { actions, retries };
    }),
  ).toEqual({ actions: 1, retries: 1 });
  await configure(page, { visible: false });
  await expect(results(page)).toHaveCount(0);
  expect(await page.evaluate(() => window.emptyState.read().connected)).toBe(
    false,
  );
  await configure(page, { visible: true });
  await expect(results(page)).toHaveCount(1);
});

test("source variants retain exact geometry and region order", async ({
  page,
}) => {
  const expected = {
    simple: [220, 67],
    customize: [159, 136.507],
    basic: [167, 262],
  };
  for (const [variant, [width, height]] of Object.entries(expected)) {
    const root = page.locator(`[data-empty-state-variant="${variant}"]`);
    const bounds = await root.boundingBox();
    expect(bounds.width).toBeCloseTo(width, 0);
    expect(bounds.height).toBeCloseTo(height, 0);
    expect(
      await root
        .locator(":scope > *")
        .evaluateAll((nodes) =>
          nodes.map((node) => node.className.replace("shlz-empty-state__", "")),
        ),
    ).toEqual(
      variant === "simple"
        ? ["visual", "title"]
        : variant === "customize"
          ? ["visual", "title", "actions"]
          : ["visual", "title", "description", "actions"],
    );
  }
});

test("fluid long content stays contained at narrow 200 percent text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await configure(page, {
    variant: "fluid",
    headingLevel: 3,
    description:
      "Измените параметры поиска или сбросьте фильтры, чтобы увидеть доступные документы и связанные с ними материалы.",
    visualLabel: "",
  });
  await page.addStyleTag({
    content: `
      html { font-size: 200%; }
    `,
  });
  const root = results(page);
  const bounds = await root.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  expect(
    await root.evaluate(
      (node) =>
        node.scrollWidth <= node.clientWidth &&
        document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await expect(root.locator(".shlz-empty-state__title")).toBeVisible();
  await expect(root.locator(".shlz-empty-state__description")).toBeVisible();
  await expect(root.getByRole("button")).toBeVisible();
});
