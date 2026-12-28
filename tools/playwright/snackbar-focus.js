import { expect } from "@playwright/test";
import { contrastRatio } from "./text-contrast.js";

export async function expectSnackbarFocus(page, root) {
  const action = root.getByRole("button", { name: "Отменить", exact: true });
  await action.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(action).toBeFocused();
  await expect(action).toHaveCSS("outline-style", "solid");
  await expect(action).toHaveCSS("outline-width", "2px");
  const paint = await action.evaluate((node) => {
    const style = window.getComputedStyle(node),
      surface = node.parentElement;
    const inset =
      Number.parseFloat(style.outlineWidth) +
      Number.parseFloat(style.outlineOffset);
    const box = node.getBoundingClientRect(),
      pill = surface.getBoundingClientRect();
    return {
      visible: node.matches(":focus-visible"),
      outline: style.outlineColor,
      background: window.getComputedStyle(surface).backgroundColor,
      clearance:
        Math.min(
          box.left - Math.max(pill.left, 0),
          Math.min(pill.right, window.innerWidth) - box.right,
          box.top - Math.max(pill.top, 0),
          Math.min(pill.bottom, window.innerHeight) - box.bottom,
        ) - inset,
    };
  });
  expect(paint.visible).toBe(true);
  expect(paint.clearance).toBeGreaterThanOrEqual(0);
  expect(contrastRatio(paint.outline, paint.background)).toBeGreaterThanOrEqual(
    3,
  );
}
