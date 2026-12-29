import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { glob, readFile } from "node:fs/promises";
import test from "node:test";
const audit = async (name) =>
  JSON.parse(await readFile(`docs/component-audits/${name}.json`, "utf8"));
const vue = await audit("vue-bar-chart");
test("Vue Bar Chart binds Dashboard authority and independent live census", async () => {
  const { authority } = await audit("dashboard-chart-source-matrix");
  assert.equal(vue.authoritativeSource, authority.file);
  assert.equal(
    createHash("sha256")
      .update(await readFile(authority.file))
      .digest("hex"),
    authority.sha256,
  );
  const canonical = await audit("bar-chart");
  const family = (await audit("project-inventory")).families.find(
    (entry) => entry.canonical_name === "Bar Chart",
  );
  assert.deepEqual(vue.occurrences, [
    { id: "bar-chart-vue-workload", kind: "live-consumer" },
  ]);
  assert.deepEqual(
    canonical.occurrences.filter(({ id }) => id.startsWith("bar-chart-vue-")),
    vue.occurrences,
  );
  assert.deepEqual(
    family.live_consumers,
    canonical.occurrences
      .filter(({ kind }) => kind === "live-consumer")
      .map(({ id }) => id),
  );
  assert.equal(vue.diagnosticOccurrenceCount, 0);
  assert.deepEqual(vue.browserTests, [
    "tools/playwright-vue/bar-chart.spec.js",
    "tools/playwright-vue/ssr-matrix.spec.js",
  ]);
});
test("Bar Chart classifies executable implementations, consumers and negative control", async () => {
  const classified = {
    implementation: [
      ...vue.implementation,
      "packages/styles/shlz.css",
      "packages/behaviors/src/index.ts",
      "packages/vue/src/index.ts",
    ],
    showcase: [
      "apps/showcase/src/main.js",
      "apps/showcase/src/reporting-dashboard-showcase.js",
    ],
    consumer: [
      "apps/vue-consumer/workload.js",
      "tools/fixtures/plain-html.html",
    ],
    negativeControl: ["tools/fixtures/vue-bar-chart-bad.mjs"],
  };
  const found = [];
  for await (const file of glob(
    "{apps,packages,tools/fixtures}/**/*.{html,js,mjs,cjs,jsx,ts,tsx,vue,php,css}",
    { exclude: ["**/dist/**", "**/node_modules/**"] },
  )) {
    if (/bar-chart|BarChart/i.test(await readFile(file, "utf8")))
      found.push(file.replaceAll("\\", "/"));
  }
  assert.deepEqual(found.sort(), Object.values(classified).flat().sort());
});
