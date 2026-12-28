import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-document-row.json",
    import.meta.url,
  ),
);
const rows = (page) => page.locator(".shlz-document-row");
test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});
test("hydrates the document census and preserves native targets", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(census.occurrences).toHaveLength(3);
  expect(
    await page.evaluate(
      () =>
        window.serverDocuments.every((node) => node.isConnected) &&
        window.documentList.row.element === window.serverDocuments[0] &&
        window.documentList.row.primary ===
          window.serverDocuments[0].querySelector("a"),
    ),
  ).toBe(true);
  const row = rows(page).first();
  await expect(row.getByRole("img")).toHaveCount(0);
  await expect(
    row.getByRole("link", { name: "Annual report.pdf" }),
  ).toHaveAttribute("href", "#annual-report");
  await expect(row.getByRole("button")).toHaveAccessibleName(
    "Pin annual report",
  );
  await expect(row.locator("img")).toHaveJSProperty("complete", true);
  expect(
    await row.locator("img").evaluate((img) => img.naturalWidth),
  ).toBeGreaterThan(0);
  const modified = row.locator(".shlz-document-row__modified");
  await expect(modified).toHaveText("15.07.2026, 13:57");
  await page.evaluate(() => {
    window.documentList.compact = true;
  });
  await expect(modified).toHaveCount(0);
  await page.evaluate(() => {
    window.documentList.compact = false;
  });
  await expect(modified).toHaveCount(1);
});
test("Tab, Space, Enter and reverse traversal keep commands independent", async ({
  page,
}) => {
  const row = rows(page).first();
  const title = row.getByRole("link");
  const button = row.getByRole("button");
  const events = () => page.evaluate(() => window.documentList.events);
  await title.focus();
  await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-style", "solid");
  await expect(row.locator(".shlz-document-row__actions")).toHaveCSS(
    "overflow",
    "visible",
  );
  await page.keyboard.press("Space");
  await expect(button).toHaveAccessibleName("Unpin annual report");
  await expect(row).toContainText("Pinned");
  await page.keyboard.press("Enter");
  expect(await events()).toEqual([
    ["pin", "click"],
    ["unpin", "click"],
  ]);
  expect(page.url()).not.toContain("#annual-report");
  await page.keyboard.press("Tab");
  await expect(rows(page).nth(1).getByRole("link")).toBeFocused();
  await expect(rows(page).nth(1).getByRole("button")).toBeDisabled();
  await page.keyboard.press("Tab");
  await expect(rows(page).last().getByRole("link")).toBeFocused();
  await expect(rows(page).last().getByRole("button")).toHaveCount(0);
  for (let i = 0; i < 3; i++) await page.keyboard.press("Shift+Tab");
  await expect(title).toBeFocused();
  await expect(title).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#annual-report$/);
  expect(await events()).toHaveLength(2);
});
test("active contrast and 240px compact geometry under stress", async ({
  page,
}) => {
  const row = rows(page).first();
  const title = row.getByRole("link");
  const contrast = async () => {
    for (const element of await row
      .locator(".shlz-document-row__content > *")
      .all())
      expect(
        (await textContrastEvidence(element)).ratio,
      ).toBeGreaterThanOrEqual(4.5);
  };
  await contrast();
  await page.evaluate(() => document.fonts.ready);
  await row.scrollIntoViewIfNeeded();
  await title.hover();
  await expect(row).toHaveCSS("background-color", "rgb(244, 246, 249)");
  await page.mouse.down();
  await contrast();
  await page.mouse.up();
  await page.keyboard.press("Tab");
  await contrast();
  const stress = rows(page).nth(1);
  await expect(stress).toHaveCSS("width", "240px");
  await expect(stress.getByRole("button")).toHaveCSS("opacity", "0.5");
  await expect(stress.locator("img")).toHaveCSS("width", "44px");
  await expect(stress.locator(".shlz-document-row__actions")).toHaveCSS(
    "width",
    "40px",
  );
  await expect(stress.locator(".shlz-document-row__modified")).toHaveCount(0);
  const link = stress.getByRole("link");
  await expect(link).toHaveAttribute("title", await link.textContent());
  expect(await link.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(
    true,
  );
  expect(await stress.evaluate((el) => el.scrollWidth === el.clientWidth)).toBe(
    true,
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
