import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-table.json",
    import.meta.url,
  ),
);
const table = (page) => page.locator(manifest.rootSelector);
const wrap = (page) => table(page).locator("..");
const configure = (page, rows) =>
  page.evaluate(
    (value) => window.tableConsumer.configure({ rows: value }),
    rows,
  );
const read = (page) => page.evaluate(() => window.tableConsumer.read());

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrates native captioned slots and packed handle semantics", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(census.occurrences).toHaveLength(1);
  expect(await page.evaluate(() => window.serverTables[0].isConnected)).toBe(
    true,
  );
  await expect(table(page)).toHaveAccessibleName("Requests");
  await expect(table(page).locator("caption")).toHaveText("Requests");
  await expect(table(page).locator("thead.shlz-table__head th")).toHaveCount(3);
  await expect(table(page).locator("tbody tr")).toHaveCount(2);
  await expect(wrap(page)).toHaveAttribute("role", "region");
  await expect(wrap(page)).toHaveAttribute("tabindex", "0");
  await expect(wrap(page)).toHaveAccessibleName("Requests");
  expect(await read(page)).toMatchObject({
    tag: "TABLE",
    rows: ["alpha", "beta"],
  });
});

test("preserves keyed row identity through reactive updates and empty content", async ({
  page,
}) => {
  const retained = table(page).locator('[data-row-id="beta"]');
  const retainedNode = await retained.elementHandle();
  await configure(page, [
    { id: "beta", request: "Second request updated", owner: "Boris" },
    { id: "gamma", request: "Third request", owner: "Galina" },
  ]);
  await expect(table(page).locator("tbody tr")).toHaveCount(2);
  expect(
    await retained.evaluate((node, before) => node === before, retainedNode),
  ).toBe(true);
  await retained.getByRole("button").click();
  expect((await read(page)).activations).toEqual(["beta"]);
  await configure(page, []);
  await expect(table(page).locator("tbody")).toContainText("No requests");
});

test("disconnects and exposes a fresh native table across remount", async ({
  page,
}) => {
  const oldTable = await table(page).elementHandle();
  await page.evaluate(() => window.tableConsumer.toggle());
  await expect(table(page)).toHaveCount(0);
  expect(await oldTable.evaluate((node) => node.isConnected)).toBe(false);
  await page.evaluate(() => window.tableConsumer.toggle());
  await table(page).getByRole("button", { name: "Open alpha" }).click();
  expect(await read(page)).toMatchObject({
    tag: "TABLE",
    activations: ["alpha"],
  });
});

test("retains core cell fidelity, real hover and local 320px keyboard overflow", async ({
  page,
}) => {
  const firstRow = table(page).locator("tbody tr").first();
  const firstCell = firstRow.locator("td").first();
  await expect(firstCell).toHaveCSS("height", "50px");
  await expect(firstCell).toHaveCSS("padding-left", "8px");
  await expect(firstCell).toHaveCSS("padding-right", "8px");
  await expect(firstCell).toHaveCSS("border-bottom-width", "1px");
  const defaultPaint = await firstCell.evaluate(
    (node) => window.getComputedStyle(node).backgroundColor,
  );
  await firstRow.hover();
  await expect(firstCell).not.toHaveCSS("background-color", defaultPaint);

  await page.setViewportSize({ width: 320, height: 720 });
  await configure(page, [
    {
      id: "wide",
      request: "A very long request title that wraps naturally",
      owner: "A very long owner name",
    },
  ]);
  await table(page).evaluate((node) => {
    node.style.minWidth = "700px";
  });
  await wrap(page).focus();
  await expect(wrap(page)).toBeFocused();
  for (let step = 0; step < 20; step++) await page.keyboard.press("ArrowRight");
  const layout = await wrap(page).evaluate((node) => ({
    clientWidth: node.clientWidth,
    scrollWidth: node.scrollWidth,
    scrollLeft: node.scrollLeft,
    pageOverflow:
      node.ownerDocument.documentElement.scrollWidth >
      node.ownerDocument.documentElement.clientWidth,
  }));
  expect(layout.clientWidth).toBeLessThan(layout.scrollWidth);
  expect(layout.scrollLeft).toBeGreaterThan(0);
  expect(layout.pageOverflow).toBe(false);
  await table(page).getByRole("button", { name: "Open wide" }).focus();
  await expect(
    table(page).getByRole("button", { name: "Open wide" }),
  ).toBeFocused();
});
