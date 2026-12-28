import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
const target = resolve(process.argv[2] ?? ".");
assert.ok(
  target === process.cwd() ||
    target === resolve("tools/fixtures/vue-document-row-bad.mjs"),
);
const { ShlzDocumentRow } = await import(
  pathToFileURL(
    target === process.cwd() ? resolve("packages/vue/dist/index.js") : target,
  )
);
const render = (extra = {}) =>
  renderToString(
    h(ShlzDocumentRow, {
      name: "<Plan>",
      href: "/plan",
      visual: "/pdf.svg",
      meta: "v1",
      modified: "Yesterday",
      role: "button",
      tabindex: 0,
      ...extra,
    }),
  );
const rich = await render();
assert.match(
  rich,
  /<a [^>]*href="\/plan"[^>]*title="&lt;Plan&gt;">&lt;Plan&gt;<\/a>/,
);
assert.match(rich, /<img src="\/pdf.svg" alt>/);
assert.match(rich, /__meta">v1/);
assert.match(rich, /__modified">Yesterday/);
assert.doesNotMatch(rich, /button|tabindex|role=/);
const action = {
  id: "save",
  label: "Save plan",
  icon: { name: "download", spriteUrl: "/icons.svg" },
};
const compact = await render({ compact: true, action });
assert.match(compact, /row--compact/);
assert.doesNotMatch(compact, /Yesterday|disabled/);
assert.match(compact, /<button [^>]*type="button"[^>]*aria-label="Save plan"/);
assert.match(
  await render({ action: { ...action, disabled: true } }),
  / disabled/,
);
