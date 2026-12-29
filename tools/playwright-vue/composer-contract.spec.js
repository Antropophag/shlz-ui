import { expect, test } from "@playwright/test";
import { renderToString } from "vue/server-renderer";
import { createDraft } from "../fixtures/composer-vue-probe.js";
import { collectHydrationErrors } from "./hydration.js";
import {
  expectClassifiedComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";

test("parent owns draft, IME commit and action across hydration and reopen", async ({
  page,
}) => {
  const errors = collectHydrationErrors(page);
  const markup = await renderToString(createDraft().app);
  await page.route("/draft", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><meta charset="utf-8"><script type="module" src="/@vite/env"></script><link rel="stylesheet" href="/packages/styles/dist/shlz.css"><main class="shlz-scope">${markup}</main>`,
    }),
  );
  await page.goto("/draft");
  const manifest = await readComponentAuditManifest(
    new globalThis.URL(
      "../../docs/component-audits/composer.json",
      import.meta.url,
    ),
  );
  await expectClassifiedComponentOccurrences(page, {
    ...manifest,
    occurrences: manifest.occurrences.filter(
      ({ id }) => id === "composer-vue-probe",
    ),
  });
  const shell = page.locator("section");
  const editor = page.getByRole("textbox", { name: "Comment" });
  const send = page.getByRole("button", { name: "Send" });
  await expect(editor).toHaveValue("<draft> & text");
  await expect(editor).toHaveAccessibleDescription("Plain text");
  await expect(editor).toHaveCSS("min-height", "128px");
  await expect(page.getByRole("toolbar")).toBeVisible();
  await expect(page.getByText("Plan.pdf")).toBeVisible();
  expect(
    await page.evaluate(async () => {
      const before = [...document.querySelectorAll("main *")];
      const { createDraft } =
        await import("/tools/fixtures/composer-vue-probe.js");
      window.probe = createDraft();
      window.probe.app.mount("main");
      const after = document.querySelectorAll("main *");
      return (
        before.length === after.length &&
        before.every((node, i) => node === after[i])
      );
    }),
  ).toBe(true);
  const update = (patch) =>
    page.evaluate((p) => {
      Object.assign(window.probe.draft, p);
    }, patch);
  const edits = () => page.evaluate(() => window.probe.edits);
  expect(await edits()).toEqual([]);
  await editor.fill(" draft ");
  await editor.press("Enter");
  await send.click();
  expect(await page.evaluate(() => window.probe.sent)).toEqual([" draft \n"]);
  await expect(editor).toHaveValue(" draft \n");
  const compose = () =>
    editor.evaluate((node) => {
      node.dispatchEvent(new window.CompositionEvent("compositionstart"));
      node.value = "文";
      node.dispatchEvent(new window.InputEvent("input", { isComposing: true }));
    });
  await compose();
  await update({ invalid: true });
  await expect(page.getByText("Invalid")).toBeVisible();
  await expect(editor).toHaveValue("文");
  expect(await edits()).toEqual([" draft ", " draft \n"]);
  await editor.dispatchEvent("compositionend");
  await editor.dispatchEvent("input");
  await update({ modelValue: "Replacement", readonly: true });
  await expect(editor).toHaveValue("Replacement");
  await expect(shell).toHaveAttribute("data-readonly", "true");
  await expect(shell).toHaveAttribute("aria-invalid", "true");
  await expect(editor).toHaveAttribute("aria-invalid", "true");
  await expect(editor).not.toBeEditable();
  await editor.focus();
  await expect(editor).toBeFocused();
  await expect(send).toBeDisabled();
  await editor.dispatchEvent("input");
  await update({ disabled: true, readonly: false });
  await expect(shell).toHaveAttribute("data-disabled", "true");
  await expect(editor).toBeDisabled();
  await expect(editor).not.toBeFocused();
  await expect(send).toBeDisabled();
  await editor.dispatchEvent("input");
  await update({ disabled: false });
  await compose();
  await update({ visible: false });
  await expect(editor).toHaveCount(0);
  await update({ visible: true });
  await expect(editor).toHaveValue("Replacement");
  await editor.fill("New");
  expect(await edits()).toEqual([" draft ", " draft \n", "文", "New"]);
  expect(errors).toEqual([]);
});
