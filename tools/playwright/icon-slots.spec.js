import { expect, test } from "@playwright/test";

// Table uses local source paths, not sprite symbols. Its filter is not square.
const slots = [
  ["#notification-demo .shlz-notification__close", 16, 16, 20, 20],
  ["#notification-demo .shlz-notification__icon", 16, 16, 16, 16],
  [".shlz-table__affordance.shlz-table__sorter", 16, 16, 16, 18],
  [".shlz-table__affordance.shlz-table__filter", 16, 18, 16, 18],
  ["#showcase-actions .shlz-dropdown__icon", 20, 20, 20, 20],
];

for (const width of [375, 1440]) {
  test(`icon consumer slots keep size and centering at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/?full=1");
    const trigger = page.getByRole("button", { name: "Действия", exact: true });
    await trigger.focus();
    await page.keyboard.press("ArrowDown");
    await expect(page.locator("#showcase-actions")).toBeVisible();
    for (const [selector, w, h, slotWidth, slotHeight] of slots) {
      const hosts = page.locator(`${selector}:visible`);
      await expect(hosts.first()).toBeVisible();
      for (const fontSize of [16, 21.5]) {
        const measurements = await hosts.evaluateAll((nodes, size) => {
          for (const node of nodes) node.style.fontSize = `${size}px`;
          return nodes.map((node) => {
            const svg = node.querySelector("svg");
            if (!svg) throw new Error(`Missing icon in ${node.className}`);
            const slot = node.getBoundingClientRect();
            const icon = svg.getBoundingClientRect();
            const ink = svg.getBBox();
            return {
              dimensions: [icon.width, icon.height, slot.width, slot.height],
              dx: icon.x + icon.width / 2 - slot.x - slot.width / 2,
              dy: icon.y + icon.height / 2 - slot.y - slot.height / 2,
              hasGeometry: ink.width > 0 && ink.height > 0,
            };
          });
        }, fontSize);
        expect(measurements.length, selector).toBeGreaterThan(0);
        for (const sample of measurements) {
          expect(sample.dimensions, selector).toEqual([
            w,
            h,
            slotWidth,
            slotHeight,
          ]);
          // Fractional page origins are valid. Check relative alignment instead.
          expect(sample.dx, selector).toBeCloseTo(0, 1);
          expect(sample.dy, selector).toBeCloseTo(0, 1);
          expect(sample.hasGeometry, selector).toBe(true);
        }
      }
    }
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  });
}
