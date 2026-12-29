import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { glob, readFile } from "node:fs/promises";
import test from "node:test";

const occurrence =
  /shlz-history-timeline|ShlzHistory(?:Timeline|Period|Entry)/i;

test("Vue History Timeline census classifies every executable implementation", async () => {
  const source = await readFile(
    "shlz-design-source/raw/svg/History of changes.svg",
  );
  assert.equal(
    createHash("sha256").update(source).digest("hex"),
    "83d8c9ab89fa7c3677ed6d4105a150f55676bcf732160892b06773d6d4ac0e76",
  );
  assert.match(source.toString("utf8", 0, 120), /width="873" height="1558"/);
  const matches = [];
  const executable =
    "{apps,packages,tools/fixtures}/**/*.{html,js,mjs,cjs,jsx,ts,tsx,vue,php,css}";
  for await (const path of glob(executable, {
    exclude: ["**/dist/**", "**/node_modules/**"],
  })) {
    if (occurrence.test(await readFile(path, "utf8")))
      matches.push(path.replaceAll("\\", "/"));
  }
  const readAudit = async (name) =>
    JSON.parse(await readFile(`docs/component-audits/${name}.json`, "utf8"));
  const inventory = await readAudit("project-inventory");
  const history = inventory.families.find(
    (family) => family.canonical_name === "History Timeline",
  );
  const classified = [
    ...history.executable_fixtures,
    ...history.live_consumers,
    ...history.production_implementation,
    "apps/vue-consumer/history-timeline.css",
    "packages/vue/src/index.ts",
    "tools/fixtures/vue-history-timeline-bad.mjs",
  ];
  assert.deepEqual(matches.sort(), classified.sort());
  assert.deepEqual(history.legacy_native_implementations, []);
  assert.deepEqual(history.inert_diagnostics, []);
  const canonical = await readAudit("history-timeline");
  const vue = await readAudit("vue-history-timeline");
  assert.deepEqual(
    vue.implementation.toSorted(),
    history.production_implementation.toSorted(),
  );
  assert.deepEqual(
    Object.fromEntries(canonical.occurrences.map(({ id, kind }) => [id, kind])),
    {
      "history-timeline-showcase-source": "executable-fixture",
      "history-timeline-data-workspace-consumer": "live-consumer",
      "history-timeline-plain-html": "executable-fixture",
      "history-timeline-source-consumer": "live-consumer",
      "history-timeline-vue-dispatch": "live-consumer",
    },
  );
  assert.equal(canonical.occurrences.length, 5);
  assert.deepEqual(
    vue.occurrences,
    canonical.occurrences.filter(({ id }) =>
      id.startsWith("history-timeline-vue-"),
    ),
  );
  assert.deepEqual(vue.browserTests, [
    "tools/playwright-vue/history-timeline.spec.js",
    "tools/playwright-vue/ssr-matrix.spec.js",
  ]);
});
