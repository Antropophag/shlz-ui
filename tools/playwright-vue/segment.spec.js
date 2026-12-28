import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-segment.json",
    import.meta.url,
  ),
);
const group = (page) => page.getByRole("group", { name: "Период отчёта" });
const read = (page) => page.evaluate(() => window.reportingPeriod.read());
const configure = (page, next) =>
  page.evaluate((value) => window.reportingPeriod.configure(value), next);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrates classified native groups and preserves singular names", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(census.occurrences).toHaveLength(manifest.occurrences.length);
  expect(
    await page.evaluate(() =>
      window.serverSegments.every((node) => node.isConnected),
    ),
  ).toBe(true);
  await expect(
    group(page).getByRole("radio", { name: "30 дней" }),
  ).toBeChecked();
  await expect(
    group(page).getByRole("radio", { name: "30 дней" }),
  ).toHaveAccessibleName("30 дней");
  await expect(group(page).locator("svg")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
});

test("pointer, Space and Arrow use one native and model event sequence", async ({
  page,
}) => {
  const month = group(page).getByRole("radio", { name: "30 дней" });
  const quarter = group(page).getByRole("radio", { name: "90 дней" });
  const label = group(page).getByText("90 дней", { exact: true });
  const paint = () =>
    label.evaluate((node) => {
      const style = window.getComputedStyle(node);
      return [style.backgroundColor, style.color];
    });
  const initialPaint = await paint();
  await label.hover();
  expect(await paint()).toEqual(initialPaint);
  await page.mouse.down();
  await expect(quarter).not.toBeChecked();
  expect(await paint()).toEqual(initialPaint);
  await page.mouse.up();
  expect(await paint()).not.toEqual(initialPaint);
  await expect(quarter).toBeChecked();
  expect(await read(page)).toEqual({
    value: "quarter",
    changes: [
      ["input", "quarter"],
      ["model", "quarter"],
      ["change", "quarter"],
    ],
  });
  await quarter.focus();
  await quarter.press("ArrowLeft");
  await expect(month).toBeFocused();
  await expect(month).toBeChecked();
  await quarter.focus();
  await quarter.press("Space");
  await expect(quarter).toBeChecked();
  expect((await read(page)).changes).toEqual([
    ["input", "quarter"],
    ["model", "quarter"],
    ["change", "quarter"],
    ["input", "month"],
    ["model", "month"],
    ["change", "month"],
    ["input", "quarter"],
    ["model", "quarter"],
    ["change", "quarter"],
  ]);
});

test("disabled, required, FormData and reactive replacement stay native", async ({
  page,
}) => {
  const form = page.locator("#segment-period-form");
  const year = group(page).getByRole("radio", { name: "Год" });
  await expect(year).toBeDisabled();
  await year.click({ force: true });
  expect((await read(page)).changes).toEqual([]);
  expect(await form.evaluate((node) => [...new window.FormData(node)])).toEqual(
    [["reportingPeriod", "month"]],
  );
  await page.evaluate(() => window.reportingPeriod.select(null));
  expect(await form.evaluate((node) => node.checkValidity())).toBe(false);
  expect((await read(page)).changes).toEqual([]);
  await configure(page, {
    options: [
      { value: "week", label: "7 дней" },
      { value: "half", label: "Полугодие" },
    ],
  });
  await expect(group(page).getByRole("radio")).toHaveCount(2);
  await expect(
    group(page).getByRole("radio", { name: "7 дней" }),
  ).not.toBeChecked();
  await expect(group(page).locator("svg")).toHaveCount(0);
  expect(
    await group(page)
      .getByRole("radio")
      .evaluateAll((radios) => radios.every((radio) => !radio.disabled)),
  ).toBe(true);
  expect((await read(page)).changes).toEqual([]);
  await configure(page, { disabled: true });
  await expect(group(page)).toHaveAttribute("disabled", "");
  expect(
    await group(page)
      .getByRole("radio")
      .evaluateAll((radios) =>
        radios.every((radio) => radio.matches(":disabled")),
      ),
  ).toBe(true);
  await group(page)
    .getByRole("radio", { name: "7 дней" })
    .click({ force: true });
  expect((await read(page)).changes).toEqual([]);
});

test("handle focus and remount do not multiply handlers", async ({ page }) => {
  await page.evaluate(() => window.reportingPeriod.focus());
  await expect(
    group(page).getByRole("radio", { name: "30 дней" }),
  ).toBeFocused();
  await configure(page, { visible: false });
  await expect(group(page)).toHaveCount(0);
  await configure(page, { visible: true });
  await group(page).getByText("90 дней", { exact: true }).click();
  expect((await read(page)).changes).toEqual([
    ["input", "quarter"],
    ["model", "quarter"],
    ["change", "quarter"],
  ]);
});

test("source geometry, real states and narrow content remain bounded", async ({
  page,
}) => {
  const expected = new Map([
    ["small", 26],
    ["medium", 33],
    ["large", 41],
  ]);
  for (const [size, height] of expected) {
    const matrix = page.locator(
      `[data-component-audit-id='vue-segment-matrix-${size}']`,
    );
    await expect(matrix).toHaveCSS("height", `${height}px`);
    await expect(matrix.getByRole("radio", { name: "Список" })).toBeChecked();
    await expect(matrix.locator("svg").first()).toHaveAttribute(
      "focusable",
      "false",
    );
  }
  const quarter = group(page).getByRole("radio", { name: "90 дней" });
  const label = quarter.locator("xpath=following-sibling::*[1]");
  const month = group(page).getByRole("radio", { name: "30 дней" });
  await expect(month).toBeChecked();
  await month.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(month).toBeFocused();
  await month.press("ArrowRight");
  await expect(quarter).toBeFocused();
  await expect(label).toHaveCSS("outline-style", "solid");
  await quarter.press("Space");
  await expect(label).toHaveCSS("background-color", "rgb(255, 255, 255)");
  expect((await textContrastEvidence(label)).ratio).toBeGreaterThanOrEqual(4.5);
  const disabled = group(page)
    .getByRole("radio", { name: "Год" })
    .locator("xpath=following-sibling::*[1]");
  await expect(disabled).toHaveCSS("cursor", "not-allowed");
  await page.setViewportSize({ width: 320, height: 900 });
  const stress = page.locator(
    "[data-component-audit-id='vue-segment-content-stress']",
  );
  expect(
    await stress.evaluate((node) => node.getBoundingClientRect().right),
  ).toBeLessThanOrEqual(320);
  for (const scale of ["100%", "200%"]) {
    await page.evaluate((size) => {
      document.documentElement.style.fontSize = size;
    }, scale);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  }
});
