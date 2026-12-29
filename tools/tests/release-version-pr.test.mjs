import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const adapter = "packages/vue/package.json";
const consumer = "apps/vue-consumer/package.json";
const read = (file) => JSON.parse(readFileSync(file, "utf8"));

// Exercise the real CLI against committed changes, without touching the checkout.
test("version PR permits only synchronized private workspace pins", (t) => {
  const cwd = mkdtempSync(path.join(tmpdir(), "shlz-version-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
  const write = (file, value) => {
    const dest = path.join(cwd, file);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(
      dest,
      typeof value === "string" ? value : JSON.stringify(value),
    );
  };
  const commit = () => {
    git("add", "-A");
    git("commit", "-qm", "fixture");
    return git("rev-parse", "HEAD");
  };
  git("init", "-q");
  git("config", "user.name", "Fixture");
  git("config", "user.email", "fixture@example.invalid");
  git("config", "commit.gpgsign", "false");
  write(".changeset/config.json", read(".changeset/config.json"));
  write("docs/releasing.md", readFileSync("docs/releasing.md", "utf8"));
  const version = "2.0.0";
  const core = ["tokens", "icons", "styles", "behaviors"];
  for (const name of core) {
    const file = `packages/${name}/package.json`;
    write(file, read(file));
  }
  write(adapter, read(adapter));
  write(consumer, read(consumer));
  const base = commit();
  for (const name of core) {
    const file = `packages/${name}/package.json`;
    const manifest = read(file);
    manifest.version = version;
    if (name === "styles") manifest.dependencies["@shlz/tokens"] = version;
    write(file, manifest);
    write(`packages/${name}/CHANGELOG.md`, `## ${version}\n`);
  }
  const vue = read(adapter);
  vue.dependencies["@shlz/behaviors"] = version;
  vue.dependencies["@shlz/icons"] = version;
  vue.peerDependencies["@shlz/styles"] = version;
  const app = read(consumer);
  app.dependencies["@shlz/styles"] = version;
  const check = (expected) => {
    commit();
    const result = spawnSync(
      process.execPath,
      [
        path.resolve("tools/release.mjs"),
        "intent",
        "--base",
        base,
        "--version-pr",
      ],
      { cwd, encoding: "utf8" },
    );
    assert.equal(result.status, expected, result.stderr);
    if (expected === 0) assert.match(result.stdout, /version-pr/);
    else assert.match(result.stderr, /version PR/);
  };
  write(adapter, vue);
  write(consumer, app);
  check(0);
  for (const modified of [
    { ...vue, private: false },
    { ...vue, scripts: { build: "other" } },
    { ...vue, version },
    { ...vue, peerDependencies: { ...vue.peerDependencies, vue: "*" } },
    { ...vue, dependencies: { "@shlz/icons": version } },
    {
      ...vue,
      dependencies: { ...vue.dependencies, "@shlz/icons": `^${version}` },
    },
  ]) {
    write(adapter, modified);
    check(1);
  }
  write(adapter, vue);
  write(consumer, read(consumer));
  check(1);
  write(consumer, { ...app, scripts: { build: "other" } });
  check(1);
  rmSync(path.join(cwd, consumer));
  check(1);
  write(consumer, app);
  write("unrelated.txt", "unexpected");
  check(1);
});
