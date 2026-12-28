import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-tooltip.json",
    import.meta.url,
  ),
);
const save = (page) => page.locator("#tooltip-save");
const native = (page) => page.locator("#tooltip-native");
const configure = (page, next) =>
  page.evaluate((value) => window.tooltipConsumer.configure(value), next);
const mount = (page, value) =>
  page.evaluate((next) => window.tooltipConsumer.mount(next), value);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrates stable sibling markup and preserves native trigger semantics", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(census.occurrences).toHaveLength(manifest.occurrences.length);
  // File Row owns native titles that repeat the complete filename, not Tooltip triggers.
  const filenames = page.locator(
    ".shlz-file-row[data-component-audit-id^='vue-file-row-'] > .shlz-file-row__content > [title]",
  );
  await expect(filenames).toHaveCount(4);
  for (const filename of await filenames.all()) {
    await expect(filename).toHaveAttribute(
      "title",
      await filename.textContent(),
    );
  }
  expect(
    await page.evaluate(() =>
      window.serverTooltipTriggers.every(
        ({ trigger, surface }) => trigger.isConnected && surface.isConnected,
      ),
    ),
  ).toBe(true);
  await expect(save(page)).toHaveAttribute("type", "button");
  await expect(native(page)).toHaveAttribute("type", "button");
  await native(page).click();
  expect(
    await page.evaluate(() => window.tooltipConsumer.read()),
  ).toMatchObject({ activations: 1 });
  const id = await save(page).getAttribute("data-shlz-tooltip-trigger");
  expect(id).toMatch(/^shlz-tooltip-/);
  await expect(page.locator(`#${id}`)).toHaveAttribute("role", "tooltip");
  await expect(page.locator(`#${id} .shlz-tooltip__arrow`)).toHaveAttribute(
    "aria-hidden",
    "true",
  );
});

test("focus delay, Escape, reopen and existing descriptions remain independent", async ({
  page,
}) => {
  const trigger = save(page);
  const id = await trigger.getAttribute("data-shlz-tooltip-trigger");
  const surface = page.locator(`#${id}`);
  await trigger.focus();
  await page.waitForTimeout(10);
  await expect(surface).toBeHidden();
  await expect(surface).toBeVisible();
  await expect(trigger).toHaveAttribute(
    "aria-describedby",
    `tooltip-save-hint ${id}`,
  );
  await page.keyboard.press("Escape");
  await expect(surface).toBeHidden();
  await expect(trigger).toHaveAttribute(
    "aria-describedby",
    "tooltip-save-hint",
  );
  await trigger.blur();
  await trigger.focus();
  await expect(surface).toBeVisible();
  expect(
    (await trigger.getAttribute("aria-describedby")).split(id).length - 1,
  ).toBe(1);
});

test("hover gap and active Escape ownership work across two instances", async ({
  page,
}) => {
  await configure(page, { openDelay: 200 });
  const first = save(page);
  const second = native(page);
  await first.hover();
  const firstSurface = page.locator(
    `#${await first.getAttribute("data-shlz-tooltip-trigger")}`,
  );
  await page.waitForTimeout(50);
  await expect(firstSurface).toBeHidden();
  await expect(firstSurface).toBeVisible();
  const box = await firstSurface.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(50);
  await expect(firstSurface).toBeVisible();

  await second.focus();
  const secondSurface = page.locator(
    `#${await second.getAttribute("data-shlz-tooltip-trigger")}`,
  );
  await expect(secondSurface).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(secondSurface).toBeHidden();
  await expect(firstSurface).toBeVisible();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(10);
  await expect(firstSurface).toBeVisible();
  await expect(firstSurface).toBeHidden();
});

test("reactive content, placement, offset and multiline update an open surface", async ({
  page,
}) => {
  const trigger = save(page);
  await trigger.focus();
  const surface = page.locator(
    `#${await trigger.getAttribute("data-shlz-tooltip-trigger")}`,
  );
  await expect(surface).toBeVisible();
  const before = await surface.boundingBox();
  await configure(page, {
    content:
      "Длинное описание сохраняемого изменения для проверки переноса строки",
    placement: "right-end",
    offset: 20,
    multiline: true,
  });
  await expect(surface).toContainText("Длинное описание");
  await expect(surface).toHaveClass(/shlz-tooltip--multiline/);
  await expect(trigger).toHaveAttribute(
    "data-shlz-tooltip-placement",
    "right-end",
  );
  await expect(trigger).toHaveAttribute("data-shlz-tooltip-offset", "20");
  await expect
    .poll(async () => (await surface.boundingBox()).x)
    .toBeGreaterThan(before.x);
  await expect(surface).toBeVisible();
});

test("pending, open and repeated unmount destroy owned state", async ({
  page,
}) => {
  const trigger = save(page);
  await configure(page, { openDelay: 200 });
  await trigger.focus();
  await mount(page, false);
  await page.waitForTimeout(250);
  await expect(page.locator("#tooltip-save")).toHaveCount(0);
  await expect(
    page.locator("[data-component-audit-id='vue-tooltip-save']"),
  ).toHaveCount(0);

  for (let index = 0; index < 3; index++) {
    await mount(page, true);
    await configure(page, { openDelay: 0 });
    await save(page).focus();
    const surface = page.locator(
      `#${await save(page).getAttribute("data-shlz-tooltip-trigger")}`,
    );
    await expect(surface).toBeVisible();
    await mount(page, false);
    await expect(surface).toHaveCount(0);
  }
  await mount(page, true);
  await configure(page, { openDelay: 0 });
  await save(page).focus();
  const finalSurface = page.locator(
    `#${await save(page).getAttribute("data-shlz-tooltip-trigger")}`,
  );
  await expect(finalSurface).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(finalSurface).toBeHidden();
  await expect(native(page)).not.toHaveAttribute("aria-describedby");
});

test("real open paint, caret and long content stay source-backed at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await configure(page, {
    content:
      "Длинное описание сохраняемого изменения для узкого экрана и переноса",
    placement: "top-end",
    openDelay: 0,
    multiline: true,
  });
  const trigger = save(page);
  await trigger.focus();
  const surface = page.locator(
    `#${await trigger.getAttribute("data-shlz-tooltip-trigger")}`,
  );
  await expect(surface).toBeVisible();
  await expect(surface).toHaveCSS("background-color", "rgb(11, 22, 35)");
  await expect(surface).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(surface).toHaveCSS("border-radius", "8px");
  await expect(surface).toHaveCSS("padding", "8px");
  await expect(surface).toHaveCSS("font-size", "15px");
  await expect(surface).toHaveCSS("font-weight", "400");
  expect((await textContrastEvidence(surface)).ratio).toBeGreaterThanOrEqual(
    4.5,
  );
  const arrow = surface.locator(".shlz-tooltip__arrow");
  await expect(arrow).toHaveCSS("width", "8px");
  await expect(arrow).toHaveCSS("height", "8px");
  const bounds = await surface.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(320);
  expect(bounds.height).toBeGreaterThan(37);
  await expect(surface.getByRole("button")).toHaveCount(0);
});
