import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-textarea.json",
    import.meta.url,
  ),
);
const configure = (page, props) =>
  page.evaluate((next) => window.commentForm.configure(next), props);
const readComment = (page) => page.evaluate(() => window.commentForm.read());
const setComment = (page, value) =>
  page.evaluate((next) => window.commentForm.set(next), value);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrated textareas retain distinct labels, errors and native nodes", async ({
  page,
}) => {
  const inventory = await expectClassifiedComponentOccurrences(page, manifest);
  const fields = await page.evaluate(() =>
    window.serverTextareas.map(({ node, label, description }) => ({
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
  expect(new Set(fields.map((item) => item.label)).size).toBe(fields.length);

  const first = page.locator("#note-0");
  const second = page.locator("#note-1");
  for (const field of [first, second]) {
    await expect(field).toHaveAccessibleName("Note");
    await expect(field).toHaveAccessibleDescription("Enter a note");
  }
  const secondDescription = await second.getAttribute("aria-describedby");
  await first.fill("Edited\nnote");
  await expect(first).not.toHaveAttribute("aria-invalid");
  await expect(second).toHaveValue("");
  await expect(second).toHaveAttribute("aria-describedby", secondDescription);

  const comment = page.locator("#comment");
  await expect(comment).toHaveAccessibleName("Comment");
  await expect(comment).toHaveAccessibleDescription("Plain text only");
  await configure(page, { error: "  Required  " });
  await expect(comment).toHaveAttribute("aria-invalid", "true");
  await expect(comment).toHaveAccessibleDescription("Plain text only Required");
  const linked = await comment.getAttribute("aria-describedby");
  await configure(page, { error: "   " });
  await expect(comment).not.toHaveAttribute("aria-invalid");
  await expect(comment).toHaveAttribute("aria-describedby", "comment-hint");
  await configure(page, { error: "Check" });
  await expect(comment).toHaveAttribute("aria-describedby", linked);
  await page.evaluate(() => window.commentForm.focus());
  await expect(comment).toBeFocused();
});

test("multiline edit, stable selection, parent replacement and form reset", async ({
  page,
}) => {
  const comment = page.locator("#comment");
  await page.getByText("Comment", { exact: true }).click();
  await expect(comment).toBeFocused();
  await comment.evaluate((node) => node.setSelectionRange(5, 5));
  await comment.evaluate((node) => {
    node.value = "First\nAdded line\nSecond line";
    node.setSelectionRange(11, 11);
    node.dispatchEvent(new window.InputEvent("input", { bubbles: true }));
  });
  await expect(comment).toHaveValue("First\nAdded line\nSecond line");
  expect(await comment.evaluate((node) => node.selectionStart)).toBe(11);
  await comment.evaluate((node) =>
    node.dispatchEvent(new window.Event("change", { bubbles: true })),
  );
  await comment.press("Tab");
  expect(await readComment(page)).toEqual({
    value: "First\nAdded line\nSecond line",
    edits: [
      ["model", "First\nAdded line\nSecond line"],
      ["input", "First\nAdded line\nSecond line"],
      ["change", "First\nAdded line\nSecond line"],
    ],
  });
  await setComment(page, "Parent\nreplacement");
  await expect(comment).toHaveValue("Parent\nreplacement");
  expect(
    await page.evaluate(() =>
      window.serverTextareas.some(
        ({ node }) => node === document.querySelector("#comment"),
      ),
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(comment).toHaveValue("First line\nSecond line");
  const data = await page
    .locator("#action-form")
    .evaluate((form) => Object.fromEntries(new window.FormData(form)));
  expect(data.comment).toBe("First line\nSecond line");
  expect(data.reviewNotes).toBe("Readonly\nnotes");
  expect(data.archivedNotes).toBeUndefined();
});

for (const trailingInput of [false, true]) {
  test(`IME publishes one multiline commit (trailing input: ${trailingInput})`, async ({
    page,
  }) => {
    const comment = page.locator("#comment");
    await comment.focus();
    await comment.evaluate((node) => {
      node.dispatchEvent(
        new window.CompositionEvent("compositionstart", { bubbles: true }),
      );
      node.value = "первая";
      node.dispatchEvent(
        new window.InputEvent("input", { bubbles: true, isComposing: true }),
      );
    });
    await configure(page, { placeholder: "Changed" });
    await expect(comment).toHaveValue("первая");
    expect(await readComment(page)).toEqual({
      value: "First line\nSecond line",
      edits: [["input", "первая"]],
    });
    await comment.evaluate((node, trailing) => {
      node.value = "первая\nвторая";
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
    const { value, edits } = await readComment(page);
    expect(value).toBe("первая\nвторая");
    expect(edits.filter(([kind]) => kind === "model")).toEqual([
      ["model", "первая\nвторая"],
    ]);
    expect(edits.filter(([kind]) => kind === "input")).toHaveLength(2);
  });
}

test("native maxlength, readonly and disabled form semantics", async ({
  page,
}) => {
  const comment = page.locator("#comment");
  await configure(page, { maxlength: 5 });
  await setComment(page, "");
  await comment.focus();
  await page.keyboard.type("1234567");
  await expect(comment).toHaveValue("12345");
  await expect(page.getByLabel("Review notes")).not.toBeEditable();
  await expect(page.getByLabel("Archived notes")).toBeDisabled();
});

test("real states and long narrow multiline content", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const comment = page.locator("#comment");
  const shell = page.locator(".shlz-field__control").filter({ has: comment });
  const contrast = async (target, pseudo) => {
    const evidence = await textContrastEvidence(target, pseudo);
    expect(evidence.ratio).toBeGreaterThanOrEqual(4.5);
  };
  await expect(shell).toHaveCSS("height", "58px");
  await expect(shell).toHaveCSS("border-radius", "8px");
  await expect(shell).toHaveCSS("background-color", "rgb(245, 245, 245)");
  await contrast(page.getByText("Comment", { exact: true }));
  await setComment(page, "");
  await contrast(comment, "::placeholder");
  await comment.hover();
  await expect(shell).toHaveCSS("background-color", "rgb(238, 240, 244)");
  await page.getByRole("button", { name: "Reset", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(comment).toBeFocused();
  expect(await comment.evaluate((node) => node.matches(":focus-visible"))).toBe(
    true,
  );
  await page.mouse.move(0, 0);
  await expect(shell).toHaveCSS("border-top-color", "rgb(37, 61, 152)");
  const value = `${"Очень длинная строка ".repeat(25)}\n${"long content ".repeat(25)}`;
  await setComment(page, value);
  await expect(comment).toHaveValue(value);
  await contrast(comment);
  await configure(page, { error: "Required" });
  await expect(shell).toHaveCSS("border-top-color", "rgb(204, 31, 31)");
  await contrast(page.getByText("Required", { exact: true }));
  await comment.blur();
  await configure(page, { error: "", readonly: true });
  await expect(comment).toHaveAttribute("readonly", "");
  await expect(shell).toHaveCSS("background-color", "rgb(245, 245, 245)");
  await expect(shell).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
  await expect(shell).toHaveCSS("opacity", "1");
  await configure(page, { readonly: false, disabled: true });
  await expect(comment).toBeDisabled();
  await expect(shell).toHaveCSS("background-color", "rgb(245, 245, 245)");
  await expect(shell).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");
  await expect(shell).toHaveCSS("opacity", "0.5");
  expect(
    await shell.evaluate((node) => node.getBoundingClientRect().right),
  ).toBeLessThanOrEqual(320);
  expect(
    await comment.evaluate((node) => window.getComputedStyle(node).whiteSpace),
  ).not.toBe("nowrap");
});
