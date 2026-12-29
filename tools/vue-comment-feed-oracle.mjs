import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
const target = resolve(process.argv[2] ?? ".");
assert.ok(
  target === process.cwd() ||
    target === resolve("tools/fixtures/vue-comment-feed-bad.mjs"),
);
const { ShlzCommentFeed, ShlzCommentItem } = await import(
  pathToFileURL(
    target === process.cwd() ? resolve("packages/vue/dist/index.js") : target,
  )
);
const html = await renderToString(
  h(ShlzCommentFeed, { label: "Ticket" }, () =>
    h(
      ShlzCommentItem,
      { author: "Ana", time: "Now", datetime: "2025-02-29" },
      () => "<detail>",
    ),
  ),
);
assert.match(
  html,
  /<ol\b.*<li\b.*<article\b.*Ana.*<span class="shlz-comment-feed__time">Now<\/span>.*&lt;detail&gt;.*<\/article>/,
);
