import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";

const candidate = resolve(process.argv[2] ?? ".");
const entry =
  candidate === process.cwd()
    ? resolve("packages/vue/dist/index.js")
    : resolve("tools/fixtures/vue-history-timeline-bad.mjs");
assert.ok(candidate === process.cwd() || candidate === entry);
const { ShlzHistoryTimeline, ShlzHistoryEntry } = await import(
  pathToFileURL(entry)
);
const eventProps = {
  kind: "created",
  actor: "Dispatch",
  time: "Now",
  datetime: "2025-02-29",
};
const timeline = h(ShlzHistoryTimeline, { label: "Route" }, () =>
  h(ShlzHistoryEntry, eventProps, () => "<route>"),
);
const markup = await renderToString(timeline);
assert.match(markup, /<ol\b.*<li\b.*<article\b.*Dispatch/);
assert.ok(markup.includes("&lt;route&gt;"));
assert.doesNotMatch(markup, /<time\b|datetime=/);
assert.ok(
  markup.includes('<span class="shlz-history-timeline__time">Now</span>'),
);
