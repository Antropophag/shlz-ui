import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { URL } from "node:url";
import ts from "typescript";
import { captureApi, compareApi } from "../lib/package-api.mjs";

async function build(t, source, extra = "", includePrivate = true) {
  const root = await mkdtemp(path.join(tmpdir(), "api-pair-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const dir = path.join(root, "@shlz/example");
  await mkdir(dir, { recursive: true });
  await writeFile(
    path.join(dir, "package.json"),
    JSON.stringify({
      name: "@shlz/example",
      version: "1.0.0",
      type: "module",
      exports: { "./public": { import: "./index.js", types: "./index.d.ts" } },
    }),
  );
  const file = path.join(dir, "index.ts");
  await writeFile(file, source);
  const program = ts.createProgram([file], {
    declaration: true,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
    types: [],
    skipLibCheck: true,
    noEmitOnError: true,
  });
  assert.equal(program.emit().emitSkipped, false);
  if (includePrivate)
    await writeFile(path.join(dir, "private.js"), "export const hidden = 1");
  await writeFile(path.join(dir, "index.js"), extra, { flag: "a" });
  return captureApi(root, ["example"]);
}

const original = `export type Mode='a'|'b'; export function show(mode:Mode){return mode.length}
export class Controller { #state = 0; }`;
test("public package diff distinguishes additions from input narrowing and JS-only removal", async (t) => {
  const before = await build(t, original, "export const live=1");
  const after = await build(t, original.replace("|'b'", ""));
  const changes = compareApi(before, after);
  const noArgument = await build(
    t,
    original.replace("mode:Mode", "").replace("mode.length", "1 as number"),
    "export const live=1",
  );
  assert.deepEqual(compareApi(before, noArgument).breaking, [
    "! @shlz/example/public value show",
  ]);
  assert.deepEqual(
    new Set(changes.breaking),
    new Set([
      "- @shlz/example/public JS live",
      "! @shlz/example/public type Mode",
      "! @shlz/example/public value show",
    ]),
  );
  const added = await build(
    t,
    original.replace("#state = 0;", "#state = 1; reset() {}") +
      "; export type NewType=number",
    "export const live=1; export const added=2",
    false,
  );
  const widenedInput = await build(
    t,
    original.replace("'b'", "'b'|'c'"),
    "export const live=1",
  );
  assert.deepEqual(compareApi(before, widenedInput).breaking, []);
  const compatible = compareApi(before, added);
  assert.deepEqual(compatible.additions, [
    "+ @shlz/example/public JS added",
    "+ @shlz/example/public type NewType",
  ]);
  assert.deepEqual(compatible.breaking, []);
  assert.deepEqual(compareApi(before, {}).breaking, ["- @shlz/example/public"]);
});

test("FileUploadFilesDetail protects readers across public entries", async () => {
  const baseline = JSON.parse(
    await readFile(
      new URL("../fixtures/package-api.json", import.meta.url),
      "utf8",
    ),
  );
  const name = "@shlz/behaviors";
  const { files, entries } = baseline[name];
  const [file, original] = Object.entries(files).find(([, text]) =>
    text.includes("interface FileUploadFilesDetail"),
  );
  const subpath = Object.keys(entries).find(
    (key) => entries[key].types === `./${file}`,
  );
  assert.ok(subpath);
  function api(text) {
    return { [name]: { ...baseline[name], files: { ...files, [file]: text } } };
  }
  const before = api(original);
  const removed = api(original.replace("source: FileUploadSource;", ""));
  const expected = (types) =>
    new Set(
      [name, `${name}/browser`, name + subpath.slice(1)].flatMap((entry) =>
        types.map((type) => `! ${entry} type ${type}`),
      ),
    );
  assert.deepEqual(
    new Set(compareApi(before, removed).breaking),
    expected(["FileUploadFilesDetail"]),
  );
  assert.deepEqual(compareApi(removed, before).breaking, []);

  const optional = api(original.replace("source:", "source?:"));
  assert.deepEqual(
    new Set(compareApi(optional, removed).breaking),
    expected(["FileUploadFilesDetail"]),
  );

  const wider = api(original.replace('"drop"', '"drop" | "paste"'));
  assert.deepEqual(
    new Set(compareApi(before, wider).breaking),
    expected(["FileUploadFilesDetail", "FileUploadSource"]),
  );
  assert.deepEqual(compareApi(wider, before).breaking, []);
});
