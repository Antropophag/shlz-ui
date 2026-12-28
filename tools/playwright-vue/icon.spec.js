import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-icon.json",
    import.meta.url,
  ),
);

for (const probe of [false, true]) {
  test(`hydrated icon census and button naming (probe=${probe})`, async ({
    page,
  }) => {
    const errors = collectHydrationErrors(page);
    await page.goto(probe ? "/?iconSizeProbe=1" : "/");
    await page.waitForFunction(() => window.consumerHydrated);
    const inventory = await expectClassifiedComponentOccurrences(page, {
      ...manifest,
      occurrences: manifest.occurrences.filter(
        (entry) => probe || !entry.probeOnly,
      ),
    });
    expect(
      await page.evaluate(
        () => window.serverIcons.filter((node) => node.isConnected).length,
      ),
    ).toBe(inventory.occurrences.length);
    const buttons = page.locator("button.shlz-button:has(svg.shlz-icon)");
    const names = ["Add", "Add large", "Leading", "Trailing"];
    if (probe) names.unshift("Run action");
    await expect(buttons).toHaveCount(names.length);
    for (const [index, name] of names.entries()) {
      const button = buttons.nth(index);
      await expect(button).toHaveAccessibleName(name);
      const icon = button.locator("svg");
      await expect(icon).toHaveAttribute("aria-hidden", "true");
      await expect(icon.locator("use")).toHaveAttribute(
        "href",
        /#shlz-icon-plus$/,
      );
      await expect
        .poll(() => icon.evaluate((node) => node.getBBox().width))
        .toBeGreaterThan(0);
    }
    expect(errors).toEqual([]);
  });
}

test("search geometry matches the plain sprite at 320px and labels update without reflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  const icon = page.locator('[data-component-audit-id="icon-vue-search"]');
  await expect(page.getByRole("img", { name: "Search" })).toHaveCount(1);
  await expect(icon).toHaveAttribute("focusable", "false");
  await expect
    .poll(() => icon.evaluate((node) => node.getBBox().width))
    .toBeGreaterThan(0);
  const geometry = () =>
    icon.evaluate((node) => {
      const { width, height } = node.getBoundingClientRect();
      const box = node.getBBox();
      return {
        width,
        height,
        em: parseFloat(window.getComputedStyle(node).fontSize),
        ink: [box.x, box.y, box.width, box.height],
      };
    });
  const initial = await geometry();
  expect([initial.width, initial.height]).toEqual([initial.em, initial.em]);
  const reference = await icon.evaluate(async (node) => {
    const svg = document.createElementNS(node.namespaceURI, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("class", "shlz-icon");
    const use = document.createElementNS(node.namespaceURI, "use");
    use.setAttribute(
      "href",
      "/packages/icons/dist/sprite.svg#shlz-icon-search",
    );
    svg.append(use);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Search");
    node.after(svg);
    await new Promise((resolve) => window.requestAnimationFrame(resolve));
    const box = svg.getBBox();
    const slots = [16, 20, 24].map((size) => {
      svg.style.inlineSize = svg.style.blockSize = `${size}px`;
      const { width, height } = svg.getBoundingClientRect();
      return [
        width,
        height,
        svg.getAttribute("viewBox"),
        svg.getAttribute("aria-label"),
      ];
    });
    svg.remove();
    return { ink: [box.x, box.y, box.width, box.height], slots };
  });
  expect(initial.ink).toEqual(reference.ink);
  expect(reference.slots).toEqual(
    [16, 20, 24].map((size) => [size, size, "0 0 24 24", "Search"]),
  );
  for (const size of [16, 20, 24]) {
    await page.evaluate(
      (px) => window.setIconProps({ style: { inlineSize: px, blockSize: px } }),
      `${size}px`,
    );
    await expect
      .poll(geometry)
      .toEqual({ ...initial, width: size, height: size });
    await expect(icon).toHaveAccessibleName("Search");
    await expect(icon).toHaveAttribute("viewBox", "0 0 24 24");
  }
  await page.evaluate(() => window.setIconProps({ style: undefined }));
  await expect.poll(geometry).toEqual(initial);
  const label = "Длинная подпись поиска ".repeat(12).trim();
  await page.evaluate((value) => window.setIconProps({ label: value }), label);
  await expect(icon).toHaveAccessibleName(label);
  expect(await geometry()).toEqual(initial);
  await page.evaluate(() =>
    window.setIconProps({
      name: "arrow-closed",
      spriteUrl: "/packages/icons/dist/sprite.svg?v=2",
      label: "  ",
    }),
  );
  await expect(icon).toHaveAttribute("viewBox", "0 0 20 20");
  await expect(icon.locator("use")).toHaveAttribute(
    "href",
    "/packages/icons/dist/sprite.svg?v=2#shlz-icon-arrow-closed",
  );
  await expect(icon).toHaveAttribute("aria-hidden", "true");
  await expect(icon).not.toHaveAttribute("role");
  await expect(icon).not.toHaveAttribute("aria-label");
  await page.evaluate(() => window.setIconProps({ label: "  Expand  " }));
  await expect(icon).toHaveAccessibleName("Expand");
  await expect(icon).not.toHaveAttribute("aria-hidden");
});
