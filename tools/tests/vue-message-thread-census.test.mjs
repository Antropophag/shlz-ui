import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { glob, readFile } from "node:fs/promises";
import test from "node:test";

const occurrence =
  /shlz-dispatch-initial|shlz-message-thread|ShlzMessage(?:Thread|Item)/i;

test("Vue Message Thread census classifies every executable implementation", async () => {
  const source = await readFile("shlz-design-source/raw/svg/Messages.svg");
  assert.equal(
    createHash("sha256").update(source).digest("hex"),
    "b61167bf011d15e5956d409d6746b5440cf4417522f1f14d6d27084bfb4b5357",
  );
  assert.match(source.toString("utf8", 0, 120), /width="1504" height="7405"/);
  const matches = [];
  const executable =
    "{apps,packages,tools/fixtures}/**/*.{html,js,mjs,cjs,jsx,ts,tsx,vue,php,css}";
  for await (const path of glob(executable, {
    exclude: ["**/dist/**", "**/node_modules/**"],
  })) {
    if (occurrence.test(await readFile(path, "utf8")))
      matches.push(path.replaceAll("\\", "/"));
  }
  assert.deepEqual(matches.sort(), [
    "apps/showcase/src/consumer-workspace.js",
    "apps/showcase/src/messaging-history-showcase.js",
    "apps/vue-consumer/message-thread.css",
    "apps/vue-consumer/message-thread.js",
    "packages/styles/components/message-thread.css",
    "packages/vue/src/index.ts",
    "packages/vue/src/message-thread.ts",
    "tools/fixtures/messaging-history-components.html",
    "tools/fixtures/vue-message-thread-bad.mjs",
  ]);
  const [canonical, vue] = await Promise.all(
    ["message-thread", "vue-message-thread"].map(async (name) =>
      JSON.parse(await readFile(`docs/component-audits/${name}.json`, "utf8")),
    ),
  );
  assert.deepEqual(
    Object.fromEntries(canonical.occurrences.map(({ id, kind }) => [id, kind])),
    {
      "message-thread-showcase-source": "executable-fixture",
      "message-thread-data-workspace-consumer": "live-consumer",
      "message-thread-plain-html": "executable-fixture",
      "message-thread-vue-dispatch": "live-consumer",
    },
  );
  assert.equal(canonical.occurrences.length, 4);
  assert.deepEqual(
    vue.occurrences,
    canonical.occurrences.filter(({ id }) =>
      id.startsWith("message-thread-vue-"),
    ),
  );
  assert.deepEqual(vue.browserTests, [
    "tools/playwright-vue/message-thread.spec.js",
    "tools/playwright-vue/ssr-matrix.spec.js",
  ]);
});
