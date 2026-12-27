import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-checkbox.json",
    import.meta.url,
  ),
);
const configure = (page, props) =>
  page.evaluate((next) => window.agreementForm.configure(next), props);
const readAgreement = (page) =>
  page.evaluate(() => window.agreementForm.read());
const setAgreement = (page, value) =>
  page.evaluate((next) => window.agreementForm.set(next), value);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrated checkboxes retain nodes, labels and independent state", async ({
  page,
}) => {
  const inventory = await expectClassifiedComponentOccurrences(page, manifest);
  const retained = await page.evaluate(() =>
    window.serverCheckboxes.map(({ node, checked }) => ({
      retained: node.isConnected && node.checked === checked,
      id: node.id,
    })),
  );
  expect(retained).toHaveLength(inventory.occurrences.length);
  expect(retained.every(({ retained: value }) => value)).toBe(true);
  await expect(page.locator("#agreement")).toHaveAccessibleName(
    "I accept the processing rules",
  );
  const first = page.locator("#choice-0");
  const second = page.locator("#choice-1");
  await expect(first).toHaveAccessibleName("Choice");
  await expect(second).toHaveAccessibleName("Choice");
  expect(await first.evaluate((node) => node.indeterminate)).toBe(true);
  await first.click({ position: { x: 8, y: 8 } });
  await expect(first).toBeChecked();
  await expect(second).toBeChecked();
  expect(await second.evaluate((node) => node.indeterminate)).toBe(false);
  await page.evaluate(() => window.agreementForm.focus());
  await expect(page.locator("#agreement")).toBeFocused();
});

test("label and Space publish exact native events and parent updates stay silent", async ({
  page,
}) => {
  const checkbox = page.locator("#agreement");
  await page
    .getByText("I accept the processing rules", { exact: true })
    .click();
  await expect(checkbox).toBeChecked();
  expect(await readAgreement(page)).toEqual({
    value: true,
    edits: [
      ["input", true],
      ["model", true],
      ["change", true],
    ],
    indeterminate: false,
  });
  await checkbox.focus();
  await checkbox.press("Space");
  await expect(checkbox).not.toBeChecked();
  const afterSpace = await readAgreement(page);
  expect(afterSpace.edits.slice(-3)).toEqual([
    ["input", false],
    ["model", false],
    ["change", false],
  ]);
  await setAgreement(page, true);
  await expect(checkbox).toBeChecked();
  expect((await readAgreement(page)).edits).toHaveLength(6);
  expect(
    await page.evaluate(
      () =>
        window.serverCheckboxes.find(({ node }) => node.id === "agreement")
          .node === document.querySelector("#agreement"),
    ),
  ).toBe(true);
});

test("indeterminate, form data, disabled omission and application reset", async ({
  page,
}) => {
  const checkbox = page.locator("#agreement");
  await configure(page, { indeterminate: true });
  expect(await checkbox.evaluate((node) => node.indeterminate)).toBe(true);
  await expect(checkbox).toBeChecked({ checked: false });
  expect((await readAgreement(page)).edits).toEqual([]);
  let data = await page
    .locator("#action-form")
    .evaluate((form) => Object.fromEntries(new window.FormData(form)));
  expect(data.agreement).toBeUndefined();
  expect(data.externalAgreement).toBe("yes");
  expect(data.disabledAgreement).toBeUndefined();
  await setAgreement(page, true);
  data = await page
    .locator("#action-form")
    .evaluate((form) => Object.fromEntries(new window.FormData(form)));
  expect(data.agreement).toBe("accepted");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(checkbox).not.toBeChecked();
  expect((await readAgreement(page)).edits).toEqual([]);
  await configure(page, { indeterminate: false });
  expect(await checkbox.evaluate((node) => node.indeterminate)).toBe(false);
});

test("real source-backed states and long label fit a narrow viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const checkbox = page.locator("#agreement");
  await expect(checkbox).toHaveCSS("width", "20px");
  await expect(checkbox).toHaveCSS("height", "20px");
  await expect(checkbox).toHaveCSS("border-radius", "6px");
  await expect(checkbox).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(checkbox).toHaveCSS("border-top-color", "rgb(209, 216, 223)");
  const labelContrast = await textContrastEvidence(
    page.getByText("I accept the processing rules", { exact: true }),
  );
  expect(labelContrast.ratio).toBeGreaterThanOrEqual(4.5);
  await checkbox.hover();
  await page.locator("#comment").focus();
  await page.keyboard.press("Tab");
  await expect(checkbox).toBeFocused();
  expect(
    await checkbox.evaluate((node) => node.matches(":focus-visible")),
  ).toBe(true);
  await expect(checkbox).toHaveCSS("outline-color", "rgb(37, 61, 152)");
  await expect(checkbox).toHaveCSS("outline-style", "solid");
  await expect(checkbox).toHaveCSS("outline-width", "1px");
  await expect(checkbox).toHaveCSS("outline-offset", "2px");
  await checkbox.press("Space");
  await expect(checkbox).toBeChecked();
  await expect(checkbox).toHaveCSS("background-color", "rgb(37, 61, 152)");
  const medium = page.locator("#external-agreement");
  await expect(medium).toHaveCSS("width", "16px");
  await expect(medium).toHaveCSS("border-radius", "4px");
  const mixed = page.locator("#choice-0");
  expect(await mixed.evaluate((node) => node.indeterminate)).toBe(true);
  await expect(mixed).toHaveCSS("background-color", "rgb(37, 61, 152)");
  const disabled = page.locator("#disabled-agreement");
  await expect(disabled).toBeDisabled();
  await expect(disabled).toHaveCSS("background-color", "rgb(115, 131, 190)");
  const longChoice = page.locator("#long-agreement").locator("..");
  expect(
    await longChoice.evaluate((node) => node.getBoundingClientRect().right),
  ).toBeLessThanOrEqual(320);
});
