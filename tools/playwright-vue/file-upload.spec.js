import { fileURLToPath } from "node:url";
import { Buffer } from "node:buffer";
import { expect, test } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  inspectComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-file-upload.json",
    import.meta.url,
  ),
);
test("delivery attachments: native chooser, source paint, compact rows and keyboard removal", async ({
  page,
}) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(await inspectComponentOccurrences(page, manifest)).toEqual({
    occurrences: ["file-upload-vue-delivery"],
    unclassifiedLegacy: [],
    diagnosticLegacy: 0,
  });
  const region = page.getByRole("region", { name: "Delivery attachments" });
  const root = region.locator(".shlz-file-upload");
  const surface = root.locator("label");
  const input = root.locator("input");
  const instructions = surface.locator("span");
  await expect(input).toHaveAccessibleName(
    "Нажмите или перетащите файл в эту область",
  );
  await expect(surface).toHaveCSS("border-style", "dashed");
  await expect(surface.locator("svg")).toHaveCSS("color", "rgb(147, 156, 165)");
  await expect(surface).toHaveCSS("width", "467px");
  await expect(surface).toHaveCSS("height", "102px");
  const contrast = async (locator) =>
    expect((await textContrastEvidence(locator)).ratio).toBeGreaterThanOrEqual(
      4.5,
    );
  await contrast(instructions);
  const pickerPaint = async () =>
    expect(surface).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await surface.hover();
  await pickerPaint();
  await contrast(instructions);
  await page.mouse.down();
  await pickerPaint();
  await contrast(instructions);
  const pointer = page.waitForEvent("filechooser");
  await page.mouse.up();
  await (await pointer).setFiles([]);
  await input.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(input).toBeFocused();
  await expect(surface).toHaveCSS("outline-style", "solid");
  await contrast(instructions);
  await expect(surface).toHaveCSS("outline-width", "2px");
  const name = "Вложение".repeat(30) + ".pdf";
  for (const key of ["Enter", "Space"]) {
    const opened = page.waitForEvent("filechooser");
    await page.keyboard.press(key);
    await (
      await opened
    ).setFiles({
      name,
      buffer: Buffer.from("abc"),
      mimeType: "application/pdf",
    });
    await expect(input).toHaveValue("");
  }
  await expect(region.locator("output")).toContainText("6 Б");
  await expect(root.locator(".shlz-file-row").first()).toHaveCSS(
    "width",
    "229px",
  );
  const buttons = root.getByRole("button", { name: `Удалить ${name}` });
  await expect(buttons).toHaveCount(2);
  await page.setViewportSize({ width: 320, height: 780 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  await expect(root.locator(".shlz-file-row__title").first()).toHaveAttribute(
    "title",
    name,
  );
  await contrast(root.locator(".shlz-file-row__title").first());
  expect(
    await root.evaluate(
      (node) =>
        node.scrollWidth <= node.clientWidth &&
        node.getBoundingClientRect().right <= window.innerWidth,
    ),
  ).toBe(true);
  await input.focus();
  await page.keyboard.press("Tab");
  await expect(buttons.first()).toBeFocused();
  await expect(buttons.first()).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Space");
  await expect(buttons).toHaveCount(1);
  const actionPaint = async () =>
    expect(buttons).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await buttons.hover();
  await actionPaint();
  await page.mouse.down();
  await actionPaint();
  await expect(region.locator("output")).toContainText("3 Б");
  await page.mouse.up();
  await expect(region.locator("output")).toContainText("0 Б");
  expect(errors).toEqual([]);
});

test("Chromium trusted drag paints the delivery target before drop", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  const root = page.locator(
    '[data-component-audit-id="file-upload-vue-delivery"]',
  );
  const surface = root.locator("label");
  await surface.scrollIntoViewIfNeeded();
  const box = await surface.boundingBox();
  await root.evaluate((node) =>
    node.addEventListener(
      "dragenter",
      (event) => {
        window.trustedUploadDrag = event.isTrusted;
      },
      { once: true },
    ),
  );
  const session = await page.context().newCDPSession(page);
  const drag = (type) =>
    session.send("Input.dispatchDragEvent", {
      type,
      x: box.x + box.width / 2,
      y: box.y + box.height / 2,
      data: {
        items: [],
        files: [
          fileURLToPath(
            new globalThis.URL("../fixtures/file-upload.html", import.meta.url),
          ),
        ],
        dragOperationsMask: 1,
      },
    });
  try {
    await drag("dragEnter");
    await drag("dragOver");
    await expect(root).toHaveAttribute("data-drag-active", "true");
    expect(await page.evaluate(() => window.trustedUploadDrag)).toBe(true);
    await expect(surface).toHaveCSS("border-style", "solid");
    await expect(surface).toHaveCSS("background-color", "rgb(244, 246, 249)");
    expect(
      (await textContrastEvidence(surface.locator("span"))).ratio,
    ).toBeGreaterThanOrEqual(4.5);
    await drag("drop");
    await expect(root).not.toHaveAttribute("data-drag-active");
    await expect(root.locator(".shlz-file-row__title")).toHaveText(
      "file-upload.html",
    );
  } finally {
    await session.detach();
  }
});
