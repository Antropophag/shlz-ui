import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";

const roots = ["apps", "packages", "tools/fixtures"];
const occurrence = /shlz-comment-feed|ShlzComment(?:Feed|Item)/i;

test("Vue Comment Feed census classifies every executable implementation", async () => {
  const matches = [];
  for (const root of roots) {
    const paths = await readdir(root, { recursive: true });
    for (const entry of paths) {
      const path = join(root, entry).replaceAll("\\", "/");
      if (
        /\/(dist|node_modules)\//.test(path) ||
        !/\.(?:html|[cm]?js|jsx|tsx?|vue|php|css)$/.test(path)
      )
        continue;
      if (occurrence.test(await readFile(path, "utf8"))) matches.push(path);
    }
  }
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
