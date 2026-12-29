import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import test from "node:test";

const roots = ["apps", "packages", "tools/fixtures"];
const extensions = new Set([
  ".html",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".ts",
  ".tsx",
  ".vue",
  ".php",
  ".css",
]);
const occurrence = /shlz-comment-feed|ShlzComment(?:Feed|Item)/i;
async function executableFiles(...directories) {
  const pending = [...directories];
  const files = [];
  while (pending.length) {
    const directory = pending.pop();
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (entry.name === "dist" || entry.name === "node_modules") continue;
      const path = join(directory, entry.name);
      if (entry.isDirectory()) pending.push(path);
      else if (extensions.has(extname(entry.name))) files.push(path);
    }
  }
  return files;
}

test("Vue Comment Feed census classifies every executable implementation", async () => {
  const files = await executableFiles(...roots);
  const matches = [];
  for (const path of files)
    if (occurrence.test(await readFile(path, "utf8")))
      matches.push(relative(".", path).replaceAll("\\", "/"));
  assert.deepEqual(matches.sort(), [
    "apps/showcase/src/comment-feed-showcase.js",
    "apps/showcase/src/comments-history-consumer.js",
    "apps/vue-consumer/comment-feed.css",
    "apps/vue-consumer/comment-feed.js",
    "packages/styles/components/comment-feed.css",
    "packages/vue/src/comment-feed.ts",
    "packages/vue/src/index.ts",
    "tools/fixtures/comment-feed.html",
    "tools/fixtures/vue-comment-feed-bad.mjs",
  ]);
  const read = async (name) =>
    JSON.parse(await readFile(`docs/component-audits/${name}.json`, "utf8"));
  const canonical = await read("comment-feed"),
    vue = await read("vue-comment-feed");
  assert.deepEqual(
    canonical.occurrences.map(({ id }) => id),
    [
      "comment-feed-showcase-source",
      "comment-feed-source-consumer",
      "comment-feed-plain-html",
      "comment-feed-vue-ticket",
    ],
  );
  assert.deepEqual(vue.occurrences, [canonical.occurrences.at(-1)]);
  assert.deepEqual(vue.browserTests, [
    "tools/playwright-vue/comment-feed.spec.js",
    "tools/playwright-vue/ssr-matrix.spec.js",
  ]);
});
