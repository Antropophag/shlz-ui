import { textContrastEvidence } from "../playwright/text-contrast.js";
import { Buffer } from "node:buffer";
import { expect, test } from "@playwright/test";
import { renderToString } from "vue/server-renderer";
import { createUpload } from "../fixtures/file-upload-vue-probe.js";
import { collectHydrationErrors } from "./hydration.js";
import {
  inspectComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";

const rows = [
  { id: "a", name: "same.txt" },
  { id: "b", name: "same.txt" },
];
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-file-upload.json",
    import.meta.url,
  ),
);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  const markup = await renderToString(createUpload(rows).app);
  await page.route("/upload-probe", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><script type="module" src="/@vite/env"></script><link rel="stylesheet" href="/packages/styles/dist/shlz.css"><main class="shlz-scope">${markup}</main>`,
    }),
  );
  await page.goto("/upload-probe");
  await expect(page.getByLabel("Documents")).toHaveAttribute("type", "file");
  expect(
    await page.evaluate(async (rows) => {
      const input = document.querySelector("input");
      const { createUpload } =
        await import("/tools/fixtures/file-upload-vue-probe.js");
      window.probe = createUpload(rows);
      window.probe.app.mount("main");
      return input === document.querySelector("input");
    }, rows),
  ).toBe(true);
  expect(await inspectComponentOccurrences(page, manifest)).toEqual({
    occurrences: ["file-upload-vue-probe"],
    unclassifiedLegacy: [],
    diagnosticLegacy: 0,
  });
  expect(errors).toEqual([]);
});

test("parent controls duplicate names, replacement and disabled commands", async ({
  page,
}) => {
  const buttons = page.getByRole("button", { name: /^Remove/ });
  await buttons.last().click();
  await expect(buttons).toHaveCount(2);
  await page.evaluate(() => {
    window.probe.state.files = [{ id: "c", name: "new" }];
    window.probe.state.disabled = true;
  });
  await expect(buttons).toHaveAccessibleName("Remove new");
  await expect(buttons).toBeDisabled();
  await buttons.dispatchEvent("click");
  await expect(page.locator("label")).toHaveAttribute("aria-disabled", "true");
  await expect(page.locator("label")).toHaveCSS("cursor", "not-allowed");
  await expect(page.getByLabel("Documents")).toBeDisabled();
  expect(await page.evaluate(() => window.probe.removals)).toEqual(["b"]);
});

test("native reselection snapshots once per change and ignores empty changes and cancel", async ({
  page,
}) => {
  const input = page.getByLabel("Documents");
  for (let i = 0; i < 2; i++) {
    await input.setInputFiles({
      name: "one",
      mimeType: "text/plain",
      buffer: Buffer.from("x"),
    });
    await expect(input).toHaveValue("");
  }
  expect(await page.evaluate(() => window.probe.pickerValues)).toEqual([
    "",
    "",
  ]);
  expect(
    await page.evaluate(
      () =>
        window.probe.selections[0].files !== window.probe.selections[1].files,
    ),
  ).toBe(true);
  await input.setInputFiles([]);
  await input.dispatchEvent("cancel");
  expect(
    await page.evaluate(() =>
      window.probe.selections.map(({ source, files }) => [
        source,
        files[0].name,
      ]),
    ),
  ).toEqual([
    ["input", "one"],
    ["input", "one"],
  ]);
});

test("drop preserves File identity, ignores foreign and disabled events and tears down during drag", async ({
  page,
}) => {
  expect(
    await page.evaluate(async () => {
      const { app, state, selections } = window.probe;
      const input = document.querySelector("input");
      const root = input.parentElement;
      const prior = new window.DataTransfer();
      prior.items.add(new window.File([], "prior"));
      input.files = prior.files;
      const transfer = new window.DataTransfer();
      transfer.items.add(new window.File(["x"], "one"));

      transfer.items.add(new window.File(["y"], "two"));
      const files = Array.from(transfer.files);
      const drag = (type) =>
        root.dispatchEvent(
          new window.DragEvent(type, {
            dataTransfer: transfer,
            cancelable: true,
          }),
        );
      const normalized = (target) =>
        target.dispatchEvent(
          new window.CustomEvent("shlz:file-upload-files", {
            bubbles: true,
            detail: { source: "drop", input, files: transfer.files },
          }),
        );
      normalized(input);
      const nested = document.createElement("div");
      nested.dataset.shlzFileUpload = "";
      root.append(nested);
      normalized(nested);
      nested.remove();
      drag("drop");
      const preserved = input.files === prior.files;
      state.disabled = true;
      await Promise.resolve();
      drag("drop");
      state.disabled = false;
      await Promise.resolve();
      drag("dragenter");
      const active = root.dataset.dragActive;
      app.unmount();
      normalized(root);
      input.dispatchEvent(new window.Event("change"));
      transfer.items.clear();
      return {
        active,
        cleared: !root.hasAttribute("data-drag-active"),
        preserved,
        commands: selections.map((s) => [
          s.source,
          s.files.length,
          s.files.every((file, i) => file === files[i]),
        ]),
      };
    }),
  ).toEqual({
    active: "true",
    cleared: true,
    preserved: true,
    commands: [["drop", 2, true]],
  });
});

test("error description and keyed order survive updates", async ({ page }) => {
  const input = page.getByLabel("Documents");
  expect(
    await page.evaluate(async () => {
      const { state } = window.probe;
      const button = document.querySelector("button");
      state.files.reverse();
      state.error = "Too large";
      await Promise.resolve();
      return document.querySelectorAll("button")[1] === button;
    }),
  ).toBe(true);
  await expect(input).toHaveAccessibleDescription("Too large");
  expect(
    (await textContrastEvidence(page.locator(".shlz-file-upload__error")))
      .ratio,
  ).toBeGreaterThanOrEqual(4.5);
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await page.evaluate(() => {
    window.probe.state.error = "";
  });
  await expect(input).not.toHaveAttribute("aria-describedby");
});
