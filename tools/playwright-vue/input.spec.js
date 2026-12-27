import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-input.json",
    import.meta.url,
  ),
);
const configure = (page, props) =>
  page.evaluate((next) => window.draftForm.configure(next), props);
const readDraft = (page) => page.evaluate(() => window.draftForm.read());
const setDraft = (page, value) =>
  page.evaluate((next) => window.draftForm.set(next), value);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrated form retains its fields, labels and distinct descriptions", async ({
  page,
}) => {
  const inventory = await expectClassifiedComponentOccurrences(page, manifest);
  const fields = await page.evaluate(() =>
    window.serverFields.map(({ node, label, description }) => ({
      retained:
        node.isConnected &&
        node.getAttribute("aria-labelledby") === label &&
        node.getAttribute("aria-describedby") === description,
      label,
      description,
    })),
  );
  expect(fields).toHaveLength(inventory.occurrences.length);
  expect(fields.every((item) => item.retained)).toBe(true);
  for (const key of ["label", "description"])
    expect(new Set(fields.map((item) => item[key])).size).toBe(fields.length);
  const first = page.locator("#alias-0");
  const second = page.locator("#alias-1");
  for (const field of [first, second]) {
    await expect(field).toHaveAccessibleName("Alias");
    await expect(field).toHaveAccessibleDescription("Enter an alias");
  }
  const secondDescription = await second.getAttribute("aria-describedby");
  await first.fill("Edited");
  await expect(first).not.toHaveAttribute("aria-invalid");
  await expect(first).not.toHaveAttribute("aria-describedby");
  await expect(second).toHaveValue("");
  await expect(second).toHaveAttribute("aria-invalid", "true");
  await expect(second).toHaveAttribute("aria-describedby", secondDescription);
  await expect(second).toHaveAccessibleDescription("Enter an alias");
  const draft = page.locator("#draft");
  await expect(draft).toHaveAccessibleName("Draft");
  await expect(draft).toHaveAccessibleDescription("Short title");
  await configure(page, { error: "  Required  " });
  await expect(draft).toHaveAttribute("aria-invalid", "true");
  await expect(draft).toHaveAccessibleDescription("Short title Required");
  await expect(draft).toHaveAccessibleName("Draft");
  const linked = await draft.getAttribute("aria-describedby");
  await configure(page, { error: "   " });
  await expect(draft).not.toHaveAttribute("aria-invalid");
  await expect(draft).toHaveAttribute("aria-describedby", "draft-hint");
  await configure(page, { error: "Check" });
  await expect(draft).toHaveAttribute("aria-describedby", linked);
  await page.evaluate(() => window.draftForm.focus());
  await expect(draft).toBeFocused();
  await expect(page.getByLabel("Reference")).toHaveAccessibleDescription(
    "Outdated",
  );
  await expect(
    page.getByLabel("Unavailable", { exact: true }),
  ).toHaveAccessibleDescription("Unavailable now");
});

test("one native edit, retained caret, parent replacement and form reset", async ({
  page,
}) => {
  const draft = page.locator("#draft");
  await page.getByText("Draft", { exact: true }).click();
  await expect(draft).toBeFocused();
  await draft.evaluate((node) => node.setSelectionRange(2, 2));
  await page.keyboard.type("x");
  await expect(draft).toHaveValue("Inxitial");
  expect(await draft.evaluate((node) => node.selectionStart)).toBe(3);
  await draft.press("Tab");
  const { edits } = await readDraft(page);
  expect(edits).toEqual([
    ["model", "Inxitial"],
    ["input", "Inxitial"],
    ["change", "Inxitial"],
  ]);
  const data = () =>
    page
      .locator("#action-form")
      .evaluate((form) => Object.fromEntries(new window.FormData(form)));
  const reference = page.getByLabel("Reference");
  await reference.focus();
  await expect(reference).toBeFocused();
  await page.keyboard.type("z");
  await expect(reference).toHaveValue("Fixed");
  await expect(page.getByLabel("Unavailable", { exact: true })).toBeDisabled();
  expect(await data()).toEqual({
    draft: "Inxitial",
    comment: "First line\nSecond line",
    reviewNotes: "Readonly\nnotes",
    reference: "Fixed",
    externalAgreement: "yes",
  });
  await setDraft(page, "");
  await expect(draft).toHaveValue("");
  await setDraft(page, "Parent");
  await expect(draft).toHaveValue("Parent");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(draft).toHaveValue("Initial");
  expect(await readDraft(page)).toEqual({ value: "Initial", edits });
  expect(await data()).toEqual({
    draft: "Initial",
    comment: "First line\nSecond line",
    reviewNotes: "Readonly\nnotes",
    reference: "Fixed",
    externalAgreement: "yes",
  });
});

for (const trailingInput of [false, true]) {
  test(`IME publishes only the committed string (trailing input: ${trailingInput})`, async ({
    page,
  }) => {
    const draft = page.locator("#draft");
    await draft.focus();
    await draft.evaluate((node) => {
      node.dispatchEvent(
        new window.CompositionEvent("compositionstart", { bubbles: true }),
      );
      node.value = "н";
      node.dispatchEvent(
        new window.InputEvent("input", { bubbles: true, isComposing: true }),
      );
    });
    await configure(page, { placeholder: "Changed" });
    await expect(draft).toHaveValue("н");
    expect(await readDraft(page)).toEqual({
      value: "Initial",
      edits: [["input", "н"]],
    });
    await draft.evaluate((node, trailing) => {
      node.value = "новый";
      if (!trailing)
        node.dispatchEvent(
          new window.InputEvent("input", { bubbles: true, isComposing: true }),
        );
      node.dispatchEvent(
        new window.CompositionEvent("compositionend", { bubbles: true }),
      );
      if (trailing)
        node.dispatchEvent(new window.InputEvent("input", { bubbles: true }));
    }, trailingInput);
    const { value, edits } = await readDraft(page);
    expect(value).toBe("новый");
    expect(edits.filter(([kind]) => kind === "model")).toEqual([
      ["model", "новый"],
    ]);
    expect(edits.filter(([kind]) => kind === "input")).toHaveLength(2);
    await setDraft(page, "");
    await draft.fill("новый");
    expect((await readDraft(page)).value).toBe("новый");
  });
}

for (const [size, height] of [
  ["large", 40],
  ["medium", 32],
]) {
  test(`${size} real field states and narrow content`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await configure(page, { size });
    const draft = page.locator("#draft");
    const shell = page.locator(".shlz-field__control").filter({ has: draft });
    const label = page.getByText("Draft", { exact: true });
    const contrast = async (target, pseudo) => {
      const evidence = await textContrastEvidence(target, pseudo);
      expect(evidence.ratio).toBeGreaterThanOrEqual(4.5);
    };
    await expect(shell).toHaveCSS("height", `${height}px`);
    await expect(shell).toHaveCSS("border-radius", `${height / 2}px`);
    await expect(shell).toHaveCSS("background-color", "rgb(245, 245, 245)");
    await contrast(label);
    await contrast(draft);
    await setDraft(page, "");
    await contrast(draft, "::placeholder");
    await draft.hover();
    await expect(shell).toHaveCSS("background-color", "rgb(238, 240, 244)");
    await contrast(draft, "::placeholder");
    await draft.click();
    await page.mouse.move(0, 0);
    await expect(shell).toHaveCSS("border-top-color", "rgb(37, 61, 152)");
    await expect(shell).toHaveCSS("background-color", "rgb(238, 240, 244)");
    const value = "СверхдлинноеНазвание".repeat(30);
    await draft.fill(value);
    await expect(draft).toHaveValue(value);
    await contrast(draft);
    await configure(page, { error: "Required" });
    await expect(shell).toHaveCSS("border-top-color", "rgb(204, 31, 31)");
    await contrast(page.getByText("Required", { exact: true }));
    await configure(page, { error: "", readonly: true });
    await expect(shell).toHaveCSS("background-color", "rgb(245, 245, 245)");
    await configure(page, { readonly: false, disabled: true });
    await expect(draft).toBeDisabled();
    expect(
      Number(
        await shell.evaluate((node) => window.getComputedStyle(node).opacity),
      ),
    ).toBeLessThan(1);
    expect(
      await shell.evaluate((node) => node.getBoundingClientRect().right),
    ).toBeLessThanOrEqual(320);
  });
}
