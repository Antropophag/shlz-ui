import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { glob, readFile } from "node:fs/promises";
import test from "node:test";
const audit = async (name) =>
  JSON.parse(await readFile(`docs/component-audits/${name}.json`, "utf8"));
const vue = await audit("vue-rich-text-toolbar");
test("Vue Rich Text Toolbar binds both authority sheets and the independent census", async () => {
  const { authoritativeSources } = await audit(
    "composer-rich-text-toolbar-source",
  );
  assert.deepEqual(
    authoritativeSources.map(({ path }) => path),
    [vue.authoritativeSource, vue.referenceSources[0]],
  );
  for (const { path, sha256 } of authoritativeSources)
    assert.equal(
      createHash("sha256")
        .update(await readFile(path))
        .digest("hex"),
      sha256,
    );
  const canonical = await audit("rich-text-toolbar");
  const inventory = (await audit("project-inventory")).families.find(
    (entry) => entry.canonical_name === "Rich Text Toolbar",
  );
  assert.equal(
    inventory.measured_counts.inertDiagnostics,
    canonical.diagnosticOccurrenceCount,
  );
  assert.equal(vue.diagnosticOccurrenceCount, 0);
  assert.deepEqual(inventory.inert_diagnostics, [
    "apps/showcase/src/comment-feed-showcase.js #comment-feed-demo .shlz-component-diagnostics .shlz-comment-feed__composer-toolbar",
  ]);
  assert.deepEqual(vue.occurrences, [
    { id: "rich-text-toolbar-vue-dispatch", kind: "live-consumer" },
    { id: "rich-text-toolbar-vue-probe", kind: "executable-fixture" },
  ]);
  assert.deepEqual(
    canonical.occurrences.filter(({ id }) =>
      id.startsWith("rich-text-toolbar-vue-"),
    ),
    vue.occurrences,
  );
  assert.deepEqual(vue.browserTests, [
    "tools/playwright-vue/rich-text-toolbar.spec.js",
    "tools/playwright-vue/ssr-matrix.spec.js",
  ]);
});
test("Rich Text Toolbar classifies executable paths including native slot substitute", async () => {
  const classified = {
    implementation: [
      ...vue.implementation,
      "packages/vue/src/index.ts",
      "packages/styles/shlz.css",
    ],
    showcase: ["apps/showcase/src/composer-showcase.js"],
    diagnostics: ["apps/showcase/src/comment-feed-showcase.js"],
    consumer: ["apps/vue-consumer/dispatch-note.js"],
    iconCensus: ["apps/vue-consumer/client.js"],
    fixture: ["tools/fixtures/rich-text-toolbar-vue-probe.js"],
    nativeSlotStub: ["tools/fixtures/composer-vue-probe.js"],
    negativeControl: ["tools/fixtures/vue-rich-text-toolbar-bad.mjs"],
  };
  const found = [];
  for await (const file of glob(
    "{apps,packages,tools/fixtures}/**/*.{html,js,mjs,cjs,jsx,ts,tsx,vue,php,css}",
    { exclude: ["**/dist/**", "**/node_modules/**"] },
  )) {
    const source = await readFile(file, "utf8");
    if (
      /rich-text-toolbar|ShlzRichTextToolbar|role(?:=|:\s*)["']toolbar/i.test(
        source,
      )
    )
      found.push(file.replaceAll("\\", "/"));
  }
  assert.deepEqual(found.sort(), Object.values(classified).flat().sort());
});
