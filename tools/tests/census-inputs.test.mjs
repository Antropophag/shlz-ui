import assert from "node:assert/strict";
import test from "node:test";
import { historicalReferences } from "./fixtures/census-inputs.mjs";

test("historical reference counts exclude only generated core release notes", () => {
  const retained = [
    "packages/styles/README.md",
    "packages/styles/src/CHANGELOG.md",
    "packages/vue/CHANGELOG.md",
    "docs/components/CHANGELOG.md",
    "apps/showcase/CHANGELOG.md",
    "packages/styles/CHANGELOG.md.js",
  ].map((path) => ({ path }));
  const notes = ["styles", "tokens", "icons", "behaviors"].map((name) => ({
    path: `packages/${name}/CHANGELOG.md`,
  }));
  assert.deepEqual(historicalReferences([...notes, ...retained]), retained);
});
