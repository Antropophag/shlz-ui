import { expect, test } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
for (const apply of [false, true])
  test(`delivery overlays: ${apply ? "apply and remount at 320px" : "Escape ownership"}`, async ({
    page,
  }) => {
    const warnings = collectHydrationErrors(page);
    if (apply) await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/");
    const root = page.locator("#delivery-review");
    await expect(root).toBeVisible();
    const button = (name) => root.getByRole("button", { name });
    const start = button("Доставка"),
      review = button("Выбрать курьера"),
      terms = button("Условия"),
      submit = button("Принять");
    const drawer = root.getByRole("dialog", { name: "Способ доставки" }),
      modal = root.getByRole("dialog", { name: "Курьерская доставка" }),
      panel = root.getByRole("region", { name: "Условия доставки" });
    await expect
      .poll(() => page.evaluate(() => window.consumerHydrated))
      .toBe(true);
    expect(
      await page.evaluate(() =>
        window.deliveryRoots.map(
          (node) =>
            node.isConnected &&
            !node.matches(":modal") &&
            !node.getClientRects().length,
        ),
      ),
    ).toEqual([true, true, true]);
    await start.press("Enter");
    await expect(review).toBeFocused();
    await page.keyboard.press("Space");
    await expect(terms).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(panel).toBeVisible();
    if (apply) {
      await expect(panel).toBeInViewport({ ratio: 0.99 });
      await page.keyboard.press("Tab");
      await expect(submit).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(root.locator("dialog")).toHaveCount(1);
      expect(
        await page.evaluate(() =>
          window.deliveryRoots.map((node) => node.isConnected),
        ),
      ).toEqual([true, false, false]);
      await expect(review).toBeFocused();
      await expect(drawer.getByRole("status")).toHaveText("Выбран курьер");
      await page.keyboard.press("Enter");
      await expect(terms).toBeFocused();
      await expect(terms).toHaveAttribute("aria-expanded", "false");
    } else {
      await page.keyboard.press("Escape");
      await expect(panel).toBeHidden();
      await expect(terms).toBeFocused();
    }
    await expect(modal).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(review).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(start).toBeFocused();
    expect(warnings).toEqual([]);
  });
