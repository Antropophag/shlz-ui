import { expect, test } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  inspectComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-planner-schedule.json",
    import.meta.url,
  ),
);
async function paint(button, background) {
  await expect(button).toHaveCSS("color", "rgb(37, 61, 152)");
  await expect(button).toHaveCSS("background-color", background);
  for (const part of await button.locator("span").all())
    expect((await textContrastEvidence(part)).ratio).toBeGreaterThanOrEqual(
      4.5,
    );
}
test("dispatcher selects concurrent crews with pointer and keyboard", async ({
  page,
}) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(await inspectComponentOccurrences(page, manifest)).toEqual({
    occurrences: ["planner-schedule-vue-dispatch"],
    unclassifiedLegacy: [],
    diagnosticLegacy: 0,
  });
  const dispatcher = page.getByRole("region", { name: "Диспетчер" });
  const viewport = dispatcher.locator('[tabindex="0"]');
  const summary = dispatcher.locator("output");
  const buttons = dispatcher.getByRole("button");
  const first = buttons.first(),
    second = buttons.last();
  await expect(buttons).toHaveCount(2);
  await expect(first).toHaveAttribute("aria-current", "true");
  await expect(summary).toContainText("Северная, 12");
  const left = await first.boundingBox(),
    right = await second.boundingBox();
  expect(left.y).toBe(right.y);
  expect(left.x + left.width).toBeLessThanOrEqual(right.x);
  expect(left.height).toBe(140);
  const base = "rgb(223, 226, 240)",
    hovered = "rgb(238, 240, 244)";
  await paint(first, base);
  await second.hover();
  await paint(second, hovered);
  await expect(second).toHaveCSS("box-shadow", /1px inset/);
  await page.mouse.down();
  await expect(second).toHaveCSS("box-shadow", /1px inset/);
  await paint(second, hovered);
  await expect(summary).toContainText("Северная, 12");
  await page.mouse.up();
  await expect(summary).toContainText("Южная, 5");
  await page.mouse.move(0, 0);
  await page.setViewportSize({ width: 320, height: 700 });
  await viewport.focus();
  await page.keyboard.press("Tab");
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS("outline", "rgb(37, 61, 152) solid 2px");
  await paint(first, base);
  await page.keyboard.press("Enter");
  await expect(summary).toContainText("Северная, 12");
  await page.keyboard.press("Tab");
  await expect(second).toBeFocused();
  await page.keyboard.press("Space");
  await expect(summary).toContainText("Южная, 5");
  await expect(second).toHaveAttribute("aria-current", "true");
  expect(
    await viewport.evaluate(
      (el) =>
        document.documentElement.scrollWidth <= 320 &&
        el.scrollWidth > el.clientWidth &&
        el.getBoundingClientRect().right <= 320,
    ),
  ).toBe(true);
  await page.evaluate(() => window.dispatcher.filterByStatus("Завершён"));
  await expect(buttons).toHaveCount(0);
  await expect(dispatcher.locator("[aria-current]")).toHaveCount(0);
  await expect(summary).toHaveText("Нет выбранного выезда");
  await expect(viewport).toBeVisible();
  await page.evaluate(() => window.dispatcher.filterByStatus(null));
  await expect(second).toHaveAttribute("aria-current", "true");
  await expect(summary).toContainText("Южная, 5");
  expect(errors).toEqual([]);
});
