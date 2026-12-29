import { expect } from "@playwright/test";

export async function selectLastWeekday(root) {
  await root.locator("[data-shlz-popover-trigger]").click();
  const surface = root.locator(".shlz-calendar");
  await expect(surface).toHaveCSS("width", "280px");
  const sunday = surface.locator('[data-date="2026-08-16"]');
  await expect(sunday).toBeInViewport({ ratio: 1 });
  const bounds = await surface.boundingBox();
  const cell = await sunday.boundingBox();
  expect(cell.x + cell.width).toBeLessThanOrEqual(bounds.x + bounds.width);
  await sunday.focus();
  await expect(sunday).toBeFocused();
  await sunday.press("Enter");
  await expect(root.getByRole("textbox")).toHaveValue("16.08.2026");
}
