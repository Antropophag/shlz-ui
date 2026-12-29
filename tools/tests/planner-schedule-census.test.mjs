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
const occurrence =
  /shlz-planner-schedule|data-shlz-planner-schedule|ShlzPlannerSchedule/i;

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

test("Planner Schedule census classifies every executable implementation", async () => {
  const files = await executableFiles(...roots);
  const matches = [];
  for (const path of files)
    if (occurrence.test(await readFile(path, "utf8")))
      matches.push(relative(".", path).replaceAll("\\", "/"));
  assert.deepEqual(matches.sort(), [
    "apps/showcase/src/planner-schedule-showcase.js",
    "apps/vue-consumer/planner-schedule.js",
    "packages/styles/components/planner-schedule.css",
    "packages/vue/src/index.ts",
    "packages/vue/src/planner-schedule.ts",
    "tools/fixtures/planner-schedule-vue-probe.js",
    "tools/fixtures/planner-schedule.html",
    "tools/fixtures/vue-planner-schedule-bad.mjs",
  ]);

  const manifest = JSON.parse(
    await readFile("docs/component-audits/planner-schedule.json", "utf8"),
  );
  assert.deepEqual(
    manifest.occurrences.map(({ id }) => id),
    [
      "planner-schedule-showcase-source",
      "planner-schedule-data-workspace",
      "planner-schedule-plain-html",
      "planner-schedule-vue-probe",
      "planner-schedule-vue-dispatch",
    ],
  );
  assert.equal(manifest.diagnosticOccurrenceCount, 0);
  const vue = JSON.parse(
    await readFile("docs/component-audits/vue-planner-schedule.json", "utf8"),
  );
  assert.deepEqual(
    vue.occurrences,
    manifest.occurrences.filter(({ id }) =>
      id.startsWith("planner-schedule-vue-"),
    ),
  );
  assert.deepEqual(vue.browserTests, [
    "tools/playwright-vue/planner-schedule.spec.js",
    "tools/playwright-vue/planner-schedule-contract.spec.js",
    "tools/playwright-vue/ssr-matrix.spec.js",
  ]);
  assert.deepEqual(manifest.browserTests, [
    "tools/playwright/planner-schedule.spec.js",
    vue.browserTests[1],
    vue.browserTests[0],
  ]);
});
