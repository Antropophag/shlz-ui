import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-switch.json",
    import.meta.url,
  ),
);
const read = (page) => page.evaluate(() => window.notificationSettings.read());
const formData = (page) =>
  page
    .locator("#notification-settings")
    .evaluate((form) => Object.fromEntries(new window.FormData(form)));
const edits = (value) => [
  ["input", value],
  ["model", value],
  ["change", value],
];
const lock = (page, state) =>
  page.evaluate((value) => window.notificationSettings.lock(value), state);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrated switches immediately update the preview without duplicate edits", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(
    await page.evaluate(
      () => window.serverSwitches.filter((node) => node.isConnected).length,
    ),
  ).toBe(census.occurrences.length);
  const alerts = page.getByRole("switch", { name: "Уведомления", exact: true });
  const details = page.getByRole("switch", { name: /Показывать текст/ });
  const preview = page.locator("#notification-preview");
  await expect(alerts).not.toBeChecked();
  await expect(details).toBeChecked();
  expect(await formData(page)).toEqual({ details: "visible" });
  await page.getByText("Уведомления", { exact: true }).click();
  await expect(alerts).toBeChecked();
  await expect(preview).toHaveText("Заказ готов к выдаче");
  await details.press("Space");
  await expect(preview).toHaveText("Новое уведомление");
  expect(await formData(page)).toEqual({ alerts: "enabled" });
  await page.evaluate(() => window.notificationSettings.focus());
  await expect(alerts).toBeFocused();
  await alerts.press("Space");
  await expect(preview).toHaveText("Уведомления выключены");
  expect((await read(page)).edits).toEqual([...edits(true), ...edits(false)]);
  await alerts.click();
  await page.locator("#notification-settings").evaluate((form) => form.reset());
  expect(await read(page)).toEqual({
    alerts: false,
    details: true,
    edits: [...edits(true), ...edits(false), ...edits(true)],
  });
  expect(await formData(page)).toEqual({ details: "visible" });
});

for (const [name, width, height, thumb, travel] of [
  ["alerts", 38, 20, 16, 18],
  ["details", 24, 14, 11.2, 10],
]) {
  test(`${name}: native focus, track, thumb, reduced motion and disabled states`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const control = page.locator(`#notification-settings [name=${name}]`);
    const label = control.locator("..");
    if (await control.isChecked()) await control.click();
    await control.focus();
    await control.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(control).toBeFocused();
    await expect(control).toHaveCSS("outline-style", "solid");
    await expect(control).toHaveCSS("outline-color", "rgb(37, 61, 152)");
    await expect(control).toHaveCSS("width", `${width}px`);
    await expect(control).toHaveCSS("height", `${height}px`);
    expect((await textContrastEvidence(label)).ratio).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(
      await label.evaluate((node) => node.getBoundingClientRect().right),
    ).toBeLessThanOrEqual(320);
    for (const enabled of [false, true]) {
      if (enabled) await control.press("Space");
      await expect(control).toBeChecked({ checked: enabled });
      await expect(control).toHaveCSS(
        "background-color",
        enabled ? "rgb(37, 61, 152)" : "rgb(209, 216, 223)",
      );
      const paint = await control.evaluate((node) => {
        const style = window.getComputedStyle(node, "::before");
        return {
          size: parseFloat(style.width),
          color: style.backgroundColor,
          translation: new window.DOMMatrix(
            style.transform === "none" ? undefined : style.transform,
          ).m41,
          duration: style.transitionDuration,
        };
      });
      expect(paint.size).toBeCloseTo(thumb, 1);
      expect(paint.color).toBe("rgb(255, 255, 255)");
      expect(paint.translation).toBeCloseTo(enabled ? travel : 0, 1);
      expect(paint.duration).toBe("0s");
      await lock(page, true);
      await expect(control).toBeDisabled();
      await expect(control).toHaveCSS("opacity", "0.4");
      const before = await read(page);
      const box = await control.boundingBox();
      await page.mouse.click(box.x + width / 2, box.y + height / 2);
      expect(await read(page)).toEqual(before);
      expect(await formData(page)).toEqual({});
      await lock(page, false);
      await control.focus();
    }
  });
}
