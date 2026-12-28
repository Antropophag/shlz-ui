import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";

test.use({ deviceScaleFactor: 2 });

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-badge.json",
    import.meta.url,
  ),
);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("the complete matrix retains server roots and source geometry", async ({
  page,
}) => {
  expect(await page.evaluate(() => window.devicePixelRatio)).toBe(2);
  const inventory = await expectClassifiedComponentOccurrences(page, manifest);
  expect(inventory.occurrences).toHaveLength(16);
  expect(
    await page.evaluate(() =>
      window.serverBadges.every((node) => node.isConnected),
    ),
  ).toBe(true);

  const matrix = page.locator("#badge-matrix");
  await expect(matrix.locator(".shlz-badge")).toHaveCount(12);
  await expect(matrix.locator(".shlz-badge-dot")).toHaveCount(2);
  for (const size of ["small", "medium"]) {
    for (const tone of ["blue", "invert", "neutral"]) {
      for (const shape of ["compact", "regular"]) {
        const badge = matrix.locator(`[data-case="${size}-${tone}-${shape}"]`);
        const box = await badge.boundingBox();
        expect(box.height).toBe(size === "small" ? 16 : 23);
        expect(box.width).toBeGreaterThanOrEqual(
          shape === "compact"
            ? size === "small"
              ? 16
              : 23
            : size === "small"
              ? 29
              : 35,
        );
        await expect(badge).toHaveCSS(
          "font-size",
          size === "small" ? "12px" : "14px",
        );
        if (tone === "blue") {
          await expect(badge).toHaveCSS("background-color", "rgb(37, 61, 152)");
          await expect(badge).toHaveCSS("color", "rgb(255, 255, 255)");
        } else if (tone === "invert") {
          await expect(badge).toHaveCSS(
            "background-color",
            "rgb(223, 226, 240)",
          );
          await expect(badge).toHaveCSS("color", "rgb(37, 61, 152)");
        } else {
          await expect(badge).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
          // Chromium snaps fractional CSS borders. Compare with a native 1.5px probe.
          const border = await badge.evaluate((node) => {
            const probe = document.createElement("span");
            probe.style.border = "1.5px solid";
            node.after(probe);
            const width = window.getComputedStyle(probe).borderTopWidth;
            probe.remove();
            return width;
          });
          await expect(badge).toHaveCSS("border-top-width", border);
        }
      }
    }
  }
  for (const tone of ["blue", "neutral"]) {
    const dot = matrix.locator(`[data-case="dot-${tone}"]`);
    expect(await dot.boundingBox()).toMatchObject({ width: 10, height: 10 });
    await expect(dot).toHaveAttribute("aria-hidden", "true");
    await expect(dot).toBeEmpty();
  }
});

test("reactive changes remove stale presentation and inaccessible attrs", async ({
  page,
}) => {
  const badge = page.locator("#reactive-badge");
  await expect(badge).toHaveAccessibleName("12 unread notifications");
  await expect(badge).toHaveClass("shlz-badge consumer-badge");
  await expect(badge).not.toHaveAttribute("role");
  await expect(badge).not.toHaveAttribute("tabindex");
  await expect(badge).not.toHaveAttribute("aria-live");
  await badge.click();
  expect(await page.evaluate(() => window.badges.readLeakedClicks())).toBe(0);
  await page.evaluate(() =>
    window.badges.update({
      content: "128",
      size: "medium",
      tone: "neutral",
      label: " 128 unread notifications ",
    }),
  );
  await expect(badge).toHaveText("128");
  await expect(badge).toHaveAccessibleName("128 unread notifications");
  await expect(badge).toHaveClass(
    "shlz-badge shlz-badge--lg shlz-badge--neutral consumer-badge",
  );
  await page.evaluate(() =>
    window.badges.update({ kind: "dot", tone: "neutral" }),
  );
  await expect(badge).toHaveClass(
    "shlz-badge-dot shlz-badge-dot--neutral consumer-badge",
  );
  await expect(badge).toBeEmpty();
  await expect(badge).toHaveAttribute("aria-hidden", "true");
  await expect(badge).not.toHaveAttribute("aria-label");
  await page.evaluate(() => window.badges.update({ content: "4", label: " " }));
  await expect(badge).toHaveClass(
    "shlz-badge shlz-badge--single consumer-badge",
  );
  await expect(badge).toHaveText("4");
  await expect(badge).not.toHaveAttribute("aria-hidden");
  await expect(badge).not.toHaveAttribute("aria-label");
});

test("context ownership and long content remain static in a narrow composition", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const parent = page.locator("#badge-parent-control");
  await expect(parent).toHaveAccessibleName("Open inbox, 7 unread messages");
  await expect(parent.locator(".shlz-badge")).toHaveCount(1);
  await expect(parent.locator(".shlz-badge")).not.toHaveAttribute("role");
  const targetBefore = await parent.boundingBox();
  const contextual = parent.locator(".shlz-badge");
  const countBefore = await contextual.boundingBox();
  await page.evaluate(() => window.badges.setInboxCount("128"));
  await expect(parent).toHaveAccessibleName("Open inbox, 128 unread messages");
  await expect(contextual).toHaveText("128");
  const countAfter = await contextual.boundingBox();
  expect(countAfter.width).toBeGreaterThan(countBefore.width);
  expect(countAfter.height).toBe(countBefore.height);
  expect(
    await contextual.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  expect(await parent.boundingBox()).toEqual(targetBefore);
  const stressed = page.locator('[data-case="medium-neutral-regular"]');
  await expect(stressed).toHaveText("128");
  expect(
    await stressed.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  expect(await stressed.boundingBox()).toMatchObject({ height: 23 });
  await parent.focus();
  await expect(parent).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.locator(".shlz-badge:focus,.shlz-badge-dot:focus"),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
});
