import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-calendar-grid.json",
    import.meta.url,
  ),
);
const grid = (page) => page.locator(manifest.rootSelector);
const configure = (page, patch) =>
  page.evaluate((value) => {
    Object.assign(window.calendarGridConsumer.state, value);
  }, patch);
const requests = (page) =>
  page.evaluate(() => window.calendarGridConsumer.requests);
async function pair(page, id, expanded) {
  await expect(grid(page).locator(`[aria-controls="${id}"]`)).toHaveAttribute(
    "aria-expanded",
    String(expanded),
  );
  await expect(grid(page).locator(`#${id}`)).toHaveJSProperty(
    "hidden",
    !expanded,
  );
}
test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});
test("native headings, keyboard requests and rejected parent changes", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(census.occurrences).toHaveLength(1);
  const root = grid(page);
  await expect(root.getByRole("table")).toHaveAccessibleName("Delivery");
  await expect(root.locator("td")).toHaveAttribute(
    "headers",
    "delivery-team delivery-period delivery-date",
  );
  await expect(root.locator("#delivery-date")).toHaveAttribute(
    "headers",
    "delivery-period",
  );
  await expect(root.locator("#delivery-period")).toHaveAttribute(
    "scope",
    "colgroup",
  );
  await pair(page, "delivery-details", true);
  await pair(page, "delivery-extra", false);
  expect(await requests(page)).toEqual([]);
  const row = root.getByRole("button", { name: "Design" });
  await row.focus();
  await page.keyboard.press("Enter");
  await expect(row).toBeFocused();
  await expect(row).toHaveCSS("outline-width", "2px");
  await pair(page, "delivery-details", false);
  await page.keyboard.press("Tab");
  const cell = root.getByRole("button", { name: "More" });
  await expect(cell).toBeFocused();
  await page.keyboard.press("Space");
  await pair(page, "delivery-extra", true);
  await configure(page, { accept: false });
  await cell.click();
  await pair(page, "delivery-extra", true);
  await configure(page, { expandedIds: ["delivery-details"] });
  await pair(page, "delivery-details", true);
  await pair(page, "delivery-extra", false);
  expect(await requests(page)).toEqual([
    { kind: "row", id: "delivery-details", expanded: false },
    { kind: "cell", id: "delivery-extra", expanded: true },
    { kind: "cell", id: "delivery-extra", expanded: false },
  ]);
});
test("detached controller is inert and remount activates once", async ({
  page,
}) => {
  const old = await grid(page).locator("button").first().elementHandle();
  await configure(page, { mounted: false });
  await expect(grid(page)).toHaveCount(0);
  expect(
    await old.evaluate((button) => {
      button.click();
      return button.getAttribute("aria-expanded");
    }),
  ).toBe("true");
  await configure(page, { mounted: true });
  await grid(page).locator("button").first().click();
  await pair(page, "delivery-details", false);
  expect(await requests(page)).toHaveLength(1);
});
test("Today geometry and narrow localized content stay local", async ({
  page,
}) => {
  const root = grid(page);
  const cell = root.locator("td");
  await expect(cell).toHaveCSS("background-color", "rgb(244, 246, 249)");
  await expect(cell).toHaveCSS("padding-left", "12px");
  await expect(cell).toHaveCSS("min-width", "160px");
  await page.setViewportSize({ width: 320, height: 780 });
  await configure(page, { label: "Длинная подпись потребителя ".repeat(5) });
  await expect(root.locator("th[scope=row]")).toHaveCSS("position", "sticky");
  await expect(cell).toHaveCSS("min-width", "136px");
  expect(
    await root.evaluate((node) => {
      node.scrollLeft = node.scrollWidth;
      return (
        node.scrollLeft > 0 &&
        node.getBoundingClientRect().right <= window.innerWidth
      );
    }),
  ).toBe(true);
});
