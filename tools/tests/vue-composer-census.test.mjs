import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { glob, readFile } from "node:fs/promises";
import test from "node:test";

const occurrence = /shlz-composer|ShlzComposer|composer-data-workspace/i;

test("Vue Composer census classifies every executable implementation", async () => {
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
    "apps/showcase/src/composer-showcase.js",
    "apps/showcase/src/showcase.css",
    "apps/vue-consumer/dispatch-reply.js",
    "packages/styles/components/composer.css",
    "packages/vue/src/composer.ts",
    "packages/vue/src/index.ts",
    "tools/fixtures/composer-vue-probe.js",
    "tools/fixtures/vue-composer-bad.mjs",
  ]);
  const [canonical, vue] = await Promise.all(
    ["composer", "vue-composer"].map(async (name) =>
      JSON.parse(await readFile(`docs/component-audits/${name}.json`, "utf8")),
    ),
  );
  assert.deepEqual(
    vue.occurrences,
    canonical.occurrences.filter(({ id }) => id.startsWith("composer-vue-")),
  );
  assert.deepEqual(vue.browserTests, [
    "tools/playwright-vue/composer-contract.spec.js",
    "tools/playwright-vue/ssr-matrix.spec.js",
  ]);
});
