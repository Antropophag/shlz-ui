import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

const candidate = resolve(process.argv[2] ?? ".");
const entry =
  candidate === process.cwd()
    ? resolve("packages/vue/dist/index.js")
    : resolve("tools/fixtures/vue-composer-bad.mjs");
assert.ok(candidate === process.cwd() || candidate === entry);
const { ShlzComposer } = await import(pathToFileURL(entry).href);
assert.ok(ShlzComposer);
const composerMarkup = await renderToString(
  createSSRApp({
    render: () =>
      h(ShlzComposer, {
        id: "draft",
        label: "Draft",
        modelValue: "<text>",
        readonly: true,
      }),
  }),
);
assert.match(
  composerMarkup,
  /<section class="shlz-composer"[^>]*data-readonly="true"/,
);
assert.match(composerMarkup, /<label[^>]*for="draft">Draft<\/label>/);
assert.match(
  composerMarkup,
  /<textarea[^>]*readonly[^>]*>&lt;text&gt;<\/textarea>/,
);
assert.doesNotMatch(composerMarkup, /footer/);
