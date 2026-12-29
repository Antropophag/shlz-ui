import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
const target = resolve(process.argv[2] ?? ".");
assert.ok(
  target === process.cwd() ||
    target === resolve("tools/fixtures/vue-file-upload-bad.mjs"),
);
const { ShlzFileUpload } = await import(
  pathToFileURL(
    target === process.cwd() ? resolve("packages/vue/dist/index.js") : target,
  )
);
const markup = await renderToString(
  h(ShlzFileUpload, {
    id: "picker",
    label: "Documents",
    spriteUrl: "/icons.svg",
    disabled: true,
    error: "Invalid",
    files: [{ id: "one", name: "<report>" }],
  }),
);
assert.match(markup, /<input[^>]*type="file"[^>]*disabled/);
assert.match(markup, /<label[^>]*for="picker"/);
assert.match(markup, /aria-describedby="picker-error"/);
assert.match(markup, /id="picker-error"[^>]*>Invalid/);
assert.match(markup, /<button[^>]*disabled/);
assert.match(markup, /&lt;report&gt;/);
