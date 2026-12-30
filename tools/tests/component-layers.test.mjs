import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import * as behaviors from "@shlz/behaviors";
import * as vue from "@shlz/vue";

const read = (path) => readFileSync(path, "utf8");
const json = (path) => JSON.parse(read(path));
const matrix = read("docs/component-layers.md");
const rows = matrix
  .split("\n")
  .filter((line) => line.startsWith("| ["))
  .map((line) =>
    line
      .split("|")
      .slice(1, -1)
      .map((cell) => cell.trim()),
  );
const names = (cell) => (cell === "—" ? [] : cell.split(", "));
const pascal = (id) =>
  id
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join("");

test("component layer rows agree with audit ownership and linked guides", () => {
  const audits = readdirSync("docs/component-audits")
    .filter((file) => file.endsWith(".json"))
    .map((file) => [file.slice(0, -5), json(`docs/component-audits/${file}`)]);
  const adapters = new Set(
    audits.filter(([id]) => id.startsWith("vue-")).map(([id]) => id.slice(4)),
  );
  const expected = new Map();
  for (const [id, audit] of audits) {
    if (
      id.startsWith("vue-") ||
      id === "domain-table-compositions" ||
      !audit.implementation?.length ||
      !audit.component
    )
      continue;
    const css = audit.implementation
      .find((path) => path.startsWith("packages/styles/components/"))
      ?.split("/")
      .pop();
    const behavior = audit.behavior?.match(
      /^packages\/behaviors\/src\/(.+)\.ts$/,
    )?.[1];
    expected.set(id, [
      audit.docs,
      css ?? "—",
      behavior ? pascal(behavior) + "Controller" : "—",
      adapters.has(id) ? "Shlz" + pascal(id) : "—",
    ]);
  }
  // Shared audit, foundation utility, and nested Vue exports have no separate family manifests.
  expected.delete("date-picker-calendar");
  for (const id of ["date-field", "calendar", "date-picker"])
    expected.set(id, [
      "docs/components/date-picker-calendar.md",
      id === "date-picker" ? "date-field.css, calendar.css" : id + ".css",
      pascal(id) + "Controller",
      id === "date-picker" ? "ShlzDatePicker" : "—",
    ]);
  expected.set("icon", [
    "docs/components/vue.md",
    "foundation.css",
    "—",
    "ShlzIcon",
  ]);
  for (const [id, extra] of Object.entries({
    "comment-feed": "ShlzCommentItem",
    "message-thread": "ShlzMessageItem",
    "history-timeline": "ShlzHistoryEntry, ShlzHistoryPeriod",
  }))
    expected.get(id)[3] += ", " + extra;
  assert.equal(rows.length, expected.size);
  for (const [link, css, controller, adapter] of rows) {
    const [, id, path] = link.match(/^\[([\w-]+)\]\((.+)\)$/);
    read(`docs/${path}`);
    assert.deepEqual(
      [`docs/${path}`, css, controller, adapter],
      expected.get(id),
      id,
    );
    expected.delete(id);
  }
});

test("matrix covers public controller and Vue component exports and bundled style modules", () => {
  assert.deepEqual(
    rows.flatMap((row) => names(row[2])).sort(),
    Object.keys(behaviors)
      .filter((name) => name.endsWith("Controller"))
      .sort(),
  );
  assert.deepEqual(
    rows.flatMap((row) => names(row[3])).sort(),
    Object.keys(vue)
      .filter((name) => name.startsWith("Shlz"))
      .sort(),
  );
  const styles = json("packages/styles/package.json");
  assert.equal(styles.exports["./shlz.css"], "./dist/shlz.css");
  const bundled = [
    ...read("packages/styles/shlz.css").matchAll(
      /@import url\("\.\/(?:components\/([^/]+\.css)|(foundation\.css))"\);/g,
    ),
  ].map((match) => match[1] ?? match[2]);
  assert.deepEqual(
    [...new Set(rows.flatMap((row) => names(row[1])))].sort(),
    bundled.sort(),
  );
  assert.equal(json("packages/vue/package.json").private, true);
});
