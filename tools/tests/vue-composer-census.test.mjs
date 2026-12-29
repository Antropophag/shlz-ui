import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { glob, readFile } from "node:fs/promises";
import test from "node:test";

const audit = async (name) =>
  JSON.parse(await readFile(`docs/component-audits/${name}.json`, "utf8"));
const vue = await audit("vue-composer");

test("Vue Composer links the authoritative Messages canvas and both browser contracts", async () => {
  const canonical = await audit("composer");
  const { authoritativeSources } = await audit(
    "composer-rich-text-toolbar-source",
  );
  const sourceSheet = authoritativeSources.find(
    ({ path }) => path === vue.authoritativeSource,
  );
  assert.equal(sourceSheet.path, "shlz-design-source/raw/svg/Messages.svg");
  assert.deepEqual(sourceSheet.canvas, { width: 1504, height: 7405 });
  const bytes = await readFile(sourceSheet.path);
  assert.equal(
    createHash("sha256").update(bytes).digest("hex"),
    sourceSheet.sha256,
  );
  assert.deepEqual(vue.occurrences, [
    { id: "composer-vue-dispatch", kind: "live-consumer" },
    { id: "composer-vue-probe", kind: "executable-fixture" },
  ]);
  assert.deepEqual(
    vue.occurrences,
    canonical.occurrences.filter(({ id }) => id.startsWith("composer-vue-")),
  );
  assert.deepEqual(vue.browserTests, [
    "tools/playwright-vue/composer-contract.spec.js",
    "tools/playwright-vue/ssr-matrix.spec.js",
  ]);
});

test("Composer executable census covers core and adapter surfaces", async () => {
  const classified = {
    implementation: [...vue.implementation, "packages/vue/src/index.ts"],
    showcase: [
      "apps/showcase/src/composer-showcase.js",
      "apps/showcase/src/showcase.css",
    ],
    dispatch: ["apps/vue-consumer/dispatch-reply.js"],
    hydration: ["tools/fixtures/composer-vue-probe.js"],
    negativeControl: ["tools/fixtures/vue-composer-bad.mjs"],
  };
  const found = [];
  for await (const file of glob(
    "{apps,packages,tools/fixtures}/**/*.{html,js,mjs,cjs,jsx,ts,tsx,vue,php,css}",
    { exclude: ["**/dist/**", "**/node_modules/**"] },
  )) {
    const source = await readFile(file, "utf8");
    if (/shlz-composer|ShlzComposer|composer-data-workspace/i.test(source))
      found.push(file.replaceAll("\\", "/"));
  }
  assert.deepEqual(found.sort(), Object.values(classified).flat().sort());
});
