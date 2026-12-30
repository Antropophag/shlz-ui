import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import test from "node:test";

const root = path.resolve(import.meta.dirname, "../..");
const exec = promisify(execFile);
const workflow = (name) =>
  readFile(path.join(root, ".github", "workflows", name), "utf8");

test("release preparation can only create a reviewable version PR", async () => {
  const source = await workflow("release-prepare.yml");
  assert.match(source, /push:\s*\n\s*branches: \[main\]/);
  assert.match(
    source,
    /changesets\/action@8488615a623b1b9c987934bb89eae8af6a946ac1/,
  );
  assert.match(source, /version-script: npm run release:version/);
  assert.doesNotMatch(source, /release:registry|npm publish|packages: write/);
});

test("package publication and rollback require protected manual authority", async () => {
  const source = await workflow("release.yml");
  assert.match(source, /workflow_dispatch:/);
  assert.doesNotMatch(source, /pull_request:|push:/);
  assert.match(source, /environment:\s*release/);
  assert.match(source, /refs\/heads\/main/);
  assert.match(source, /cancel-in-progress: false/);
  assert.match(source, /release-registry\.mjs publish/);
  assert.match(source, /release-registry\.mjs verify/);
  assert.match(source, /release-registry\.mjs promote/);
  assert.match(source, /release-registry\.mjs rollback/);
  assert.match(source, /release-registry\.mjs restore/);
  assert.match(source, /steps\.release_record\.outcome == 'failure'/);
  assert.doesNotMatch(source, /npm unpublish|release-registry\.mjs delete/);
});

test("publish prepares lockfile Chromium from an empty cache before checks", async (t) => {
  const steps = (await workflow("release.yml")).split(/^      - name: /m);
  const ci = steps.findIndex((step) =>
    step.includes("run: npm ci --ignore-scripts"),
  );
  const setup = steps.findIndex((step) =>
    step.includes("install --with-deps chromium"),
  );
  const check = steps.findIndex((step) => step.includes("npm run check"));
  assert.ok(ci > 0 && ci < setup && setup < check);
  for (const index of [setup, check]) {
    assert.match(steps[index], /^        if: inputs.operation == 'publish'$/m);
  }
  assert.doesNotMatch(steps[setup], /continue-on-error|secrets\./);
  const cli = "node_modules/@playwright/test/cli.js";
  assert.ok(
    steps[setup]
      .trimEnd()
      .endsWith(`run: node ${cli} install --with-deps chromium`),
  );

  const cache = await mkdtemp(path.join(os.tmpdir(), "release-browser-"));
  t.after(() => rm(cache, { recursive: true, force: true }));
  const { stdout } = await exec(
    process.execPath,
    // A --with-deps dry run would require preinstalled Linux packages.
    [cli, "install", "chromium", "--dry-run"],
    {
      cwd: root,
      env: { PATH: process.env.PATH, PLAYWRIGHT_BROWSERS_PATH: cache },
    },
  );
  assert.ok(stdout.includes(path.join(cache, "chromium-")));
});

test("pull-request CI validates release policy and intent without credentials", async () => {
  const source = await workflow("ci.yml");
  assert.match(source, /npm run release:policy/);
  assert.match(source, /npm run release:intent/);
  assert.match(source, /github\.event_name == 'pull_request'/);
  assert.doesNotMatch(source, /GITLAB_NPM_PUBLISH_TOKEN/);
});

test("registry consumer mode fails before network access without configuration", async () => {
  await assert.rejects(
    exec(
      "node",
      ["tools/package-consumer-smoke.mjs", "--manifest", "missing.json"],
      {
        cwd: root,
        env: { PATH: process.env.PATH },
      },
    ),
    (error) =>
      /registry configuration is missing/.test(error.stderr) &&
      /GITLAB_NPM_READ_TOKEN/.test(error.stderr) &&
      !/ENOTFOUND|ECONNREFUSED/.test(error.stderr),
  );
});

test("consumer and rollback evidence cover every public release seam", async () => {
  const consumer = await readFile(
    path.join(root, "tools/package-consumer-smoke.mjs"),
    "utf8",
  );
  for (const entry of [
    "@shlz/behaviors/select",
    "@shlz/behaviors/calendar",
    "@shlz/behaviors/calendar-grid",
    "@shlz/behaviors/date-field",
    "@shlz/behaviors/date-picker",
  ])
    assert.match(consumer, new RegExp(entry));

  const registry = await readFile(
    path.join(root, "tools/release-registry.mjs"),
    "utf8",
  );
  assert.match(registry, /actor: process\.env\.GITHUB_ACTOR/);
  assert.match(registry, /priorLatest: plan\.priorLatest/);
});
