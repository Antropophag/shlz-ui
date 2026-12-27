import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-avatar.json",
    import.meta.url,
  ),
);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("all twelve named variants retain server roots and source geometry", async ({
  page,
}) => {
  await expectClassifiedComponentOccurrences(page, manifest);
  expect(
    await page.evaluate(
      () => window.serverAvatars.filter((node) => node.isConnected).length,
    ),
  ).toBe(13);
  const matrix = page.locator("#avatar-matrix");
  await expect(matrix.getByRole("img")).toHaveCount(12);
  for (const [size, font] of [
    [24, 12],
    [32, 14],
    [40, 16],
    [64, 20],
  ]) {
    for (const kind of ["text", "image", "icon"]) {
      const root = matrix.locator(
        `[data-component-audit-id="vue-avatar-${kind}-${size}"]`,
      );
      await expect(
        matrix.getByRole("img", {
          name: `Образец ${kind} ${size}`,
          exact: true,
        }),
      ).toHaveCount(1);
      await expect(root).toHaveCSS("border-radius", "50%");
      await expect(root).toHaveCSS(
        "background-color",
        kind === "icon" ? "rgb(191, 191, 191)" : "rgb(223, 226, 240)",
      );
      const box = await root.boundingBox();
      expect(box).toMatchObject({ width: size, height: size });
      if (kind === "text") {
        await expect(root).toHaveText("АП");
        await expect(root).toHaveCSS("font-size", `${font}px`);
        await expect(root.locator("img")).toHaveCount(0);
        continue;
      }
      const asset = root.locator("img");
      await asset.evaluate((node) => node.decode());
      const extent = kind === "image" ? size : size * 0.625;
      const inset = (size - extent) / 2;
      expect(await asset.boundingBox()).toEqual({
        x: box.x + inset,
        y: box.y + inset,
        width: extent,
        height: extent,
      });
      if (kind === "image")
        await expect(asset).toHaveCSS("object-fit", "cover");
      else await expect(asset).toHaveAttribute("alt", "");
    }
  }
});

test("changing profile removes obsolete content, names and styling", async ({
  page,
}) => {
  const update = (props) =>
    page.evaluate((next) => window.identities.update(next), props);
  const recipient = page.locator("#recipient");
  const marker = recipient.locator(".shlz-avatar");
  await expect(marker).toHaveAttribute("aria-hidden", "true");
  const src = await page
    .locator("#avatar-matrix .shlz-avatar__image")
    .first()
    .getAttribute("src");
  await update({ content: { kind: "image", src }, label: "  " });
  await expect(marker.locator("img")).toHaveAttribute("alt", "");
  await expect(marker).toHaveText("");
  await expect(marker).not.toHaveAttribute("aria-hidden");
  await expect(recipient.getByRole("img")).toHaveCount(0);
  await update({
    content: { kind: "icon", src: "/packages/icons/dist/icons/user-1.svg" },
    size: 64,
    label: " Анна ",
  });
  await expect(marker).toHaveCSS("width", "64px");
  await expect(marker).toHaveAccessibleName("Анна");
  await expect(marker.locator("img")).toHaveAttribute("alt", "");
  await update({ content: { kind: "text", text: "ПС" } });
  await expect(marker).toHaveText("ПС");
  await expect(marker.locator("img")).toHaveCount(0);
  await expect(marker).not.toHaveAttribute("aria-label");
  await expect(marker).toHaveClass("shlz-avatar shlz-avatar--32");
});

test("recipient name wraps without shrinking or focusing the marker", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const recipient = page.locator("#recipient");
  await expect(recipient.locator(".shlz-avatar")).toHaveCSS("width", "32px");
  expect(
    await recipient.evaluate(
      (node) =>
        node.scrollWidth <= node.clientWidth &&
        node.lastElementChild.getBoundingClientRect().height > 25,
    ),
  ).toBe(true);
  await expect(recipient.getByRole("img")).toHaveCount(0);
  await page.keyboard.press("Tab");
  await expect(page.locator(".shlz-avatar:focus-within")).toHaveCount(0);
});
