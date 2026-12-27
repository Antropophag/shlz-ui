import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-link.json",
    import.meta.url,
  ),
);
const read = (page) => page.evaluate(() => window.formNavigation.read());
const configure = (page, next) =>
  page.evaluate((props) => window.formNavigation.configure(props), next);
const delivery = (page) =>
  page.locator('[data-component-audit-id="vue-link-delivery"]');

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrated anchors keep native Tab order, Enter and click navigation", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(
    await page.evaluate(
      () => window.serverLinks.filter((node) => node.isConnected).length,
    ),
  ).toBe(census.occurrences.length);
  const link = delivery(page);
  await expect(link).toHaveAttribute("target", "_self");
  await expect(link).toHaveAttribute("rel", "bookmark");
  await expect(link).toHaveAccessibleName(/Настройки доставки/);
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS("outline-color", "rgb(37, 61, 152)");
  await expect(link).toHaveCSS("outline-style", "solid");
  await link.press("Tab");
  const alerts = page.getByRole("link", { name: "Настройки уведомлений" });
  await expect(alerts).toBeFocused();
  await alerts.press("Enter");
  await expect(page).toHaveURL(/#notification-settings$/);
  await link.click();
  await expect(page).toHaveURL(/#preferences$/);
  expect((await read(page)).clicks).toEqual(["#preferences"]);
});

test("unavailable text drops focus and handlers; restored slot uses the latest href", async ({
  page,
}) => {
  const link = delivery(page);
  await configure(page, { href: null, label: "Нет доступа" });
  await expect(link).toHaveText("Нет доступа");
  for (const name of ["href", "tabindex", "role", "rel", "target"])
    await expect(link).not.toHaveAttribute(name);
  await expect(link).toHaveCSS("color", "rgb(115, 131, 190)");
  await link.evaluate((node) => {
    node.focus();
    node.click();
  });
  await expect(link).not.toBeFocused();
  expect(await read(page)).toEqual({ clicks: [], tag: "SPAN" });
  await configure(page, { href: "#draft", label: "Черновик", cancel: true });
  await expect(link).toHaveAccessibleName("Черновик");
  await link.click();
  await expect(page).not.toHaveURL(/#draft$/);
  await configure(page, { href: "#action-form", cancel: false });
  await link.press("Enter");
  await expect(page).toHaveURL(/#action-form$/);
  expect(await read(page)).toEqual({
    clicks: ["#draft", "#action-form"],
    tag: "A",
  });
});

test("long narrow link uses source paints during real hover and press", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const link = delivery(page);
  await expect(link).toHaveCSS("font-size", "16px");
  await expect(link).toHaveCSS("line-height", "21px");
  const bounds = await link.boundingBox();
  expect(bounds.height).toBeGreaterThan(21);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  const paint = async (color) => {
    await expect(link).toHaveCSS("color", color);
    expect((await textContrastEvidence(link)).ratio).toBeGreaterThanOrEqual(
      4.5,
    );
  };
  await paint("rgb(37, 61, 152)");
  await link.hover();
  await paint("rgb(66, 91, 166)");
  await page.mouse.down();
  await paint("rgb(22, 39, 115)");
  await page.mouse.up();
  await expect(page).toHaveURL(/#preferences$/);
});
