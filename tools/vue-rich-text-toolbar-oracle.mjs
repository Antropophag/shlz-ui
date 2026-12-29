import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

const candidate = resolve(process.argv[2] ?? ".");
const entry =
  candidate === process.cwd()
    ? resolve("packages/vue/dist/index.js")
    : resolve("tools/fixtures/vue-rich-text-toolbar-bad.mjs");
assert.ok(candidate === process.cwd() || candidate === entry);
const { ShlzRichTextToolbar } = await import(pathToFileURL(entry).href);
assert.ok(ShlzRichTextToolbar);
const html = await renderToString(
  createSSRApp({
    render: () =>
      h(ShlzRichTextToolbar, {
        label: "Format",
        spriteUrl: "/icons.svg",
        disabled: true,
        groups: [
          {
            id: "type",
            label: "Style",
            commands: [
              { id: "b", label: "Bold", icon: "bold-type", pressed: false },
            ],
          },
        ],
      }),
  }),
);
assert.match(
  html,
  /<div class="shlz-rich-text-toolbar"[^>]*role="toolbar"[^>]*aria-label="Format"[^>]*aria-disabled="true"/,
);
assert.match(
  html,
  /<div class="shlz-rich-text-toolbar__group"[^>]*role="group"[^>]*aria-label="Style"/,
);
assert.match(
  html,
  /<button[^>]*type="button"[^>]*aria-label="Bold"[^>]*aria-pressed="false"[^>]*disabled/,
);
assert.match(
  html,
  /<svg[^>]*aria-hidden="true"[^>]*><use href="\/icons.svg#[^"]*bold-type"/,
);
