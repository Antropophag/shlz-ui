import { textContrastEvidence } from "../playwright/text-contrast.js";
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
      "../../docs/component-audits/vue-composer.json",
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
  await expect(editor).toHaveValue("\n\n<draft> & text");
  await expect(editor).toHaveAccessibleDescription("Plain text");
  await expect(editor).toHaveCSS("min-height", "128px");
  await expect(page.getByRole("toolbar")).toBeVisible();
  await expect(send).toBeEnabled();
  await expect(send).not.toBeFocused();
  for (const text of [
    shell.locator("label"),
    page.getByText("Plain text"),
    editor,
    page.getByText("Plan.pdf"),
    page.getByText("Ready"),
    send,
  ]) {
    await expect(text).toBeVisible();
    await readable(text);
  }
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
  await expect(editor).toHaveValue("\n\n<draft> & text");
  await update({ modelValue: "\nreplacement" });
  await expect(editor).toHaveValue("\nreplacement");
  expect(await edits()).toEqual([]);
  await editor.fill(" draft ");
  await editor.press("Enter");
  await editor.press("Tab");
  await expect(send).toBeFocused();
  await expect(send).not.toHaveCSS("outline-style", "none");
  await readable(send);
  await send.hover();
  await readable(send);
  await page.mouse.down();
  expect(await send.evaluate((node) => node.matches(":active"))).toBe(true);
  await readable(send);
  await page.mouse.up();
  expect(await page.evaluate(() => window.probe.sent)).toEqual([" draft \n"]);
  await expect(editor).toHaveValue(" draft \n");
  const compose = () =>
    editor.evaluate((node) => {
      node.dispatchEvent(new window.CompositionEvent("compositionstart"));
      node.value = "文";
      node.dispatchEvent(new window.InputEvent("input", { isComposing: true }));
    });
  const frame = shell.locator(".shlz-composer__frame");

  await compose();
  await update({ invalid: true });
  await expect(page.getByText("Invalid")).toBeVisible();
  await expect(frame).toHaveCSS("border-top-color", "rgb(204, 31, 31)");
  await readable(page.getByText("Invalid"));
  await readable(editor);
  await expect(editor).toHaveValue("文");
  expect(await edits()).toEqual([" draft ", " draft \n"]);
  await editor.dispatchEvent("compositionend");
  await editor.dispatchEvent("input");
  expect(await edits()).toEqual([" draft ", " draft \n", "文"]);
  await update({ modelValue: "Replacement", readonly: true });
  await expect(editor).toHaveValue("Replacement");
  await expect(shell).toHaveAttribute("data-readonly", "true");
  await expect(shell).toHaveAttribute("aria-invalid", "true");
  await expect(editor).toHaveAttribute("aria-invalid", "true");
  await expect(editor).not.toBeEditable();
  await expect(frame).toHaveCSS("background-color", "rgb(238, 240, 244)");
  await readable(editor);
  await editor.focus();
  await expect(editor).toBeFocused();
  await expect(send).toBeDisabled();
  await editor.dispatchEvent("input");
  await update({ disabled: true });
  await expect(editor).toBeDisabled();
  await expect(shell).toHaveCSS("opacity", "0.5");
  await update({ readonly: false, invalid: false });
  await expect(editor).not.toHaveAttribute("aria-invalid");
  await expect(shell).toHaveAttribute("data-disabled", "true");
  await expect(editor).toBeDisabled();
  await expect(editor).not.toBeFocused();
  await expect(send).toBeDisabled();
  await editor.dispatchEvent("input");
  await update({ disabled: false });
  await compose();
  const previous = await editor.elementHandle();
  await update({ visible: false });
  await previous.dispatchEvent("compositionend");
  await expect(editor).toHaveCount(0);
  await update({ visible: true });
  await expect(editor).toHaveValue("Replacement");
  await compose();
  await editor.dispatchEvent("input");
  await editor.dispatchEvent("compositionend");
  await editor.fill("New");
  expect(await edits()).toEqual([" draft ", " draft \n", "文", "文", "New"]);
  expect(errors).toEqual([]);
});

async function readable(locator) {
  expect((await textContrastEvidence(locator)).ratio).toBeGreaterThanOrEqual(
    4.5,
  );
}

test("dispatch reply: real action paints, keyboard, long content and doubled text", async ({
  page,
}) => {
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  const manifest = await readComponentAuditManifest(
    new globalThis.URL(
      "../../docs/component-audits/vue-composer.json",
      import.meta.url,
    ),
  );
  await expectClassifiedComponentOccurrences(page, {
    ...manifest,
    occurrences: manifest.occurrences.filter(
      ({ kind }) => kind === "live-consumer",
    ),
  });
  const shell = page.locator(".shlz-composer"),
    field = shell.getByRole("textbox", { name: "Ответ диспетчеру" }),
    send = shell.getByRole("button", { name: "Ответить" }),
    status = shell.getByRole("status");
  await expect(send).toBeDisabled();
  await field.fill("Первый");
  await expect(send).toBeEnabled();
  await expect(send).toHaveCSS("color", "rgb(11, 22, 35)");
  await expect(send).toHaveCSS("background-color", "rgb(238, 240, 244)");
  await readable(send);
  await readable(field);
  await readable(shell.locator("label"));
  await expect(shell.locator(".shlz-composer__frame")).toHaveCSS(
    "border-top-color",
    "rgb(37, 61, 152)",
  );
  await field.press("Tab");
  await expect(send).toBeFocused();
  await expect(send).toHaveCSS("outline-style", "solid");
  await readable(send);
  await send.press("Enter");
  await expect(status).toHaveText("Отправлено: Первый");
  await readable(status);
  await expect(field).toHaveValue("");
  await field.fill("Второй");
  await send.hover();
  await expect(send).toHaveCSS("color", "rgb(37, 61, 152)");
  await readable(send);
  await page.mouse.down();
  await expect(send).toHaveCSS("background-color", "rgb(223, 226, 240)");
  await readable(send);
  await page.mouse.up();
  await expect(status).toHaveText("Отправлено: Второй");
  await page.setViewportSize({ width: 320, height: 800 });
  const long = "Доставка".repeat(80);
  await field.fill(long);
  expect(
    await shell.evaluate((root) => {
      const nodes = [
        ...root.querySelectorAll("label,textarea,button,[role=status]"),
      ];
      const sizes = nodes.map((node) =>
        parseFloat(window.getComputedStyle(node).fontSize),
      );
      nodes.forEach((node, i) => (node.style.fontSize = `${sizes[i] * 2}px`));
      return nodes.every(
        (node, i) =>
          parseFloat(window.getComputedStyle(node).fontSize) === sizes[i] * 2,
      );
    }),
  ).toBe(true);
  for (const text of [shell.locator("label"), field, status, send])
    await readable(text);
  await field.press("Tab");
  await send.press("Space");
  await expect(status).toHaveText(`Отправлено: ${long}`);
  await readable(status);
  await expect(status).toHaveCSS("line-height", "normal");
  expect(
    await shell.evaluate((root) =>
      [root, ...root.querySelectorAll("*")].every(
        (node) => node.scrollWidth <= node.clientWidth + 1 || !node.clientWidth,
      ),
    ),
  ).toBe(true);
});
