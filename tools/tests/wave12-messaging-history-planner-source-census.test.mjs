import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { historicalReferences } from "./fixtures/census-inputs.mjs";

const manifestPath =
  "docs/component-audits/messaging-history-planner-compositions.json";
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const censusRoots = ["apps", "packages", "tools", "docs/components"];
const sourceExtensions = new Set([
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
  ".md",
]);
const currentTestPath = relative(".", fileURLToPath(import.meta.url));
const promotedPlannerPaths = new Set([
  "apps/vue-consumer/planner-schedule.js",
  "packages/vue/src/planner-schedule.ts",
  "tools/fixtures/vue-planner-schedule-bad.mjs",
  "tools/playwright-vue/planner-schedule.spec.js",
  "tools/vue-planner-schedule-oracle.mjs",
  "apps/showcase/src/planner-schedule-showcase.js",
  "docs/components/planner-schedule.md",
  "packages/styles/components/planner-schedule.css",
  "packages/styles/shlz.css",
  "tools/fixtures/planner-schedule-vue-probe.js",
  "tools/playwright-vue/planner-schedule-contract.spec.js",
  "tools/fixtures/planner-schedule.html",
  "tools/generate.mjs",
  "tools/playwright/planner-schedule.spec.js",
  "tools/tests/component-audit-manifest.test.mjs",
  "tools/tests/planner-schedule-census.test.mjs",
  "tools/tests/planner-schedule-oracle.mjs",
  "tools/tests/planner-schedule.test.mjs",
  "tools/tests/fixtures/planner-schedule-known-bad.css",
]);
const promotedMessagingHistoryPaths = new Set([
  "apps/vue-consumer/history-timeline.js",
  "packages/vue/src/history-timeline.ts",
  "tools/playwright-vue/history-timeline.spec.js",
  "tools/tests/vue-history-timeline-census.test.mjs",
  "tools/fixtures/vue-history-timeline-bad.mjs",
  "apps/vue-consumer/history-timeline.css",
  "tools/vue-history-timeline-oracle.mjs",
  "apps/vue-consumer/message-thread.js",
  "packages/vue/src/message-thread.ts",
  "tools/playwright-vue/message-thread.spec.js",
  "tools/tests/vue-message-thread-census.test.mjs",
  "tools/fixtures/vue-message-thread-bad.mjs",
  "tools/playwright-vue/ssr-matrix.spec.js",
  "tools/vue-message-thread-oracle.mjs",
  "packages/vue/src/comment-feed.ts",
  "apps/vue-consumer/comment-feed.js",
  "tools/playwright-vue/comment-feed.spec.js",
  "tools/tests/vue-comment-feed-census.test.mjs",
  "apps/showcase/src/comment-feed-showcase.js",
  "apps/showcase/src/comments-history-consumer.js",
  "apps/showcase/src/consumer-workspace.js",
  "apps/showcase/src/messaging-history-showcase.js",
  "docs/components/message-thread.md",
  "docs/components/comment-feed.md",
  "docs/components/history-timeline.md",
  "packages/styles/components/message-thread.css",
  "packages/styles/components/comment-feed.css",
  "packages/styles/components/history-timeline.css",
  "packages/styles/shlz.css",
  "tools/fixtures/messaging-history-components.html",
  "tools/fixtures/comment-feed.html",
  "tools/generate.mjs",
  "tools/playwright/messaging-history-components.spec.js",
  "tools/playwright/comments-history-fidelity.spec.js",
  "tools/tests/component-audit-manifest.test.mjs",
  "tools/tests/messaging-history-components.test.mjs",
  "tools/tests/comments-history-fidelity.test.mjs",
  "tools/tests/comments-history-fidelity-oracle.mjs",
  "tools/tests/fixtures/comments-history-fidelity-known-bad.json",
  "tools/tests/pr57-regression-oracle.mjs",
]);
const promotedBarChartPaths = new Set([
  "apps/showcase/src/reporting-dashboard-showcase.js",
  "docs/components/bar-chart.md",
  "docs/components/reporting-dashboard.md",
  "packages/behaviors/src/bar-chart-model.ts",
  "packages/behaviors/src/bar-chart.ts",
  "packages/styles/components/bar-chart.css",
  "tools/playwright/bar-chart.spec.js",
  "tools/tests/bar-chart-contract-oracle.mjs",
  "tools/tests/bar-chart-model.test.mjs",
  "tools/tests/reporting-dashboard-source.test.mjs",
]);
const scopeMatchers = {
  messaging:
    /(?:data-component-audit-id\s*=\s*["']messaging-history-planner-messaging|shlz-(?:messaging|messages|message-thread|conversation)|data-(?:shlz-)?(?:messaging|messages|message-thread)|customElements\.define\(\s*["']shlz-(?:messaging|messages|message-thread)|<(?:shlz-)?(?:messaging|messages|message-thread)\b|(?:class|function|const|let|var)\s+(?:Messaging|Messages|MessageThread|Conversation)\b|export\s*\{[^}]*\b(?:Messaging|Messages|MessageThread|Conversation)\b|(?:^|\/)(?:messaging|messages|message-thread|conversation)\.(?:html|js|jsx|mjs|cjs|ts|tsx|vue|php|css)$)/i,
  history:
    /(?:data-component-audit-id\s*=\s*["']messaging-history-planner-history|shlz-(?:change-history|history-of-changes|audit-history)|data-(?:shlz-)?(?:change-history|history-of-changes|audit-history)|customElements\.define\(\s*["']shlz-(?:change-history|history-of-changes|audit-history)|<(?:shlz-)?(?:change-history|history-of-changes|audit-history)\b|(?:class|function|const|let|var)\s+(?:ChangeHistory|HistoryOfChanges|AuditHistory)\b|export\s*\{[^}]*\b(?:ChangeHistory|HistoryOfChanges|AuditHistory)\b|(?:^|\/)(?:change-history|history-of-changes|audit-history)\.(?:html|js|jsx|mjs|cjs|ts|tsx|vue|php|css)$)/i,
  planner:
    /(?:data-component-audit-id\s*=\s*["']messaging-history-planner-planner|shlz-(?:planner|event-planner|schedule-planner)|data-(?:shlz-)?(?:planner|event-planner|schedule-planner)|customElements\.define\(\s*["']shlz-(?:planner|event-planner|schedule-planner)|<(?:shlz-)?(?:planner|event-planner|schedule-planner)\b|(?:class|function|const|let|var)\s+(?:Planner|EventPlanner|SchedulePlanner)\b|export\s*\{[^}]*\b(?:Planner|EventPlanner|SchedulePlanner)\b|(?:^|\/)(?:planner|event-planner|schedule-planner)\.(?:html|js|jsx|mjs|cjs|ts|tsx|vue|php|css)$)/i,
};
const primitiveSignature =
  /\bshlz-(?:notification|snackbar|file-row|document-row|avatar)\b|data-component-audit-id\s*=\s*["'][^"']*(?:notification|snackbar|file-row|document-row|avatar)/i;
const genericTerminology =
  /\b(?:messaging|messages?|conversation|change history|history of changes|planner|scheduling|employees?|events?|attachments?|text editor)\b/i;

async function filesBelow(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name === "dist" || entry.name === "node_modules") continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await filesBelow(path)));
    else if (sourceExtensions.has(extname(entry.name))) files.push(path);
  }
  return files;
}

const validateSubscopes = (candidate) => {
  const levels = [
    "source-integrity",
    "structural-contract",
    "runtime-browser",
    "accessibility",
    "focused-visual",
    "consumer-integration",
    "responsive-content-stress",
  ];
  for (const name of ["messaging", "history", "planner"]) {
    const scope = candidate.subscopes?.[name];
    assert.ok(
      scope?.authority && typeof scope.authority === "object",
      `${name}.authority is required`,
    );
    assert.ok(scope.authority.source, `${name}.authority.source is required`);
    assert.match(
      scope.authority.hash ?? "",
      /^[a-f0-9]{64}$/,
      `${name}.authority.hash is required`,
    );
    assert.ok(
      scope.authority.canvas?.width > 0 && scope.authority.canvas?.height > 0,
      `${name}.authority.canvas is required`,
    );
    assert.ok(
      Array.isArray(scope.authority.frames) &&
        scope.authority.frames.length > 0,
      `${name}.authority.frames is required`,
    );
    assert.ok(
      Array.isArray(scope.authority.observed) &&
        scope.authority.observed.length > 0,
      `${name}.authority.observed is required`,
    );
    for (const key of ["occurrences", "limitations", "findings"])
      assert.ok(Array.isArray(scope[key]), `${name}.${key} must be an array`);
    assert.ok(
      scope.limitations.length > 0,
      `${name}.limitations must be explicit`,
    );
    assert.deepEqual(
      Object.keys(scope.evidence ?? {}).sort(),
      [...levels].sort(),
      `${name}.evidence must classify every level`,
    );
    for (const [level, claim] of Object.entries(scope.evidence))
      assert.match(
        claim,
        /^(?:pass|not-applicable):\s+\S/,
        `${name}.evidence.${level} must be specific`,
      );
    assert.ok(
      ["VERIFIED", "FINDINGS"].includes(scope.disposition),
      `${name}.disposition is required`,
    );
    if (scope.disposition === "FINDINGS")
      assert.ok(
        scope.findings.length > 0,
        `${name}.findings must explain FINDINGS`,
      );
    assert.ok(scope.primitiveBoundary, `${name}.primitiveBoundary is required`);
  }
};

test("Wave 12 authoritative sources retain exact hashes and frame geometry", async () => {
  const expectedFrames = { messaging: 5, history: 1, planner: 7 };
  for (const [name, scope] of Object.entries(manifest.subscopes)) {
    const bytes = await readFile(scope.authority.source);
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      scope.authority.hash,
    );
    const source = bytes.toString("utf8");
    assert.match(
      source,
      new RegExp(
        `width="${scope.authority.canvas.width}" height="${scope.authority.canvas.height}" viewBox="0 0 ${scope.authority.canvas.width} ${scope.authority.canvas.height}"`,
      ),
    );
    assert.equal(
      (source.match(/stroke="#253D98" stroke-dasharray="10 5"/g) ?? []).length,
      expectedFrames[name],
    );
    for (const frame of scope.authority.frames) {
      assert.match(
        source,
        new RegExp(
          `<rect[^>]*x="${frame.x}"[^>]*y="${frame.y}"[^>]*width="${frame.width}"[^>]*height="${frame.height}"[^>]*stroke="#253D98"[^>]*stroke-dasharray="10 5"`,
        ),
      );
    }
  }
});

test("Wave 12 manifest requires independent complete sub-scope ledgers", () => {
  assert.equal(manifest.schemaVersion, 2);
  assert.equal(manifest.component, "messaging-history-planner-compositions");
  validateSubscopes(manifest);
  for (const name of ["messaging", "history", "planner"]) {
    const scope = manifest.subscopes[name];
    assert.deepEqual(scope.occurrences, []);
    assert.deepEqual(scope.findings, []);
    assert.equal(scope.disposition, "VERIFIED");
    for (const level of [
      "runtime-browser",
      "accessibility",
      "focused-visual",
      "consumer-integration",
      "responsive-content-stress",
    ])
      assert.match(scope.evidence[level], /^not-applicable:\s+\S/);
    for (const key of [
      "authority",
      "occurrences",
      "evidence",
      "limitations",
      "findings",
      "disposition",
    ]) {
      const incomplete = JSON.parse(JSON.stringify(manifest));
      delete incomplete.subscopes[name][key];
      assert.throws(
        () => validateSubscopes(incomplete),
        new RegExp(`${name}\\.${key}`),
      );
    }
  }
});

test("Wave 12 census proves independent higher-level absence", async () => {
  const files = (await Promise.all(censusRoots.map(filesBelow))).flat();
  const sources = await Promise.all(
    files
      .filter(
        (path) =>
          relative(".", path) !== currentTestPath &&
          !promotedPlannerPaths.has(relative(".", path)) &&
          !promotedMessagingHistoryPaths.has(relative(".", path)) &&
          !promotedBarChartPaths.has(relative(".", path)),
      )
      .map(async (path) => ({
        path: relative(".", path),
        source: await readFile(path, "utf8"),
      })),
  );
  const auditPaths = new Set(manifest.terminologyCensus.auditEvidencePaths);
  for (const [name, matcher] of Object.entries(scopeMatchers)) {
    const found = sources
      .filter(
        ({ path, source }) =>
          !auditPaths.has(path) &&
          !promotedPlannerPaths.has(path) &&
          !promotedMessagingHistoryPaths.has(path) &&
          !promotedBarChartPaths.has(path) &&
          matcher.test(`${path}\n${source}`),
      )
      .map(({ path }) => path);
    assert.deepEqual(found, [], `${name} has unclassified surfaces`);
  }
  const references = historicalReferences(sources);
  const primitivePaths = references
    .filter(({ source }) => primitiveSignature.test(source))
    .map(({ path }) => path)
    .sort();
  assert.deepEqual(
    primitivePaths,
    manifest.primitiveDependencies.map(({ path }) => path).sort(),
  );
  const terminologyPaths = references
    .filter(({ source }) => genericTerminology.test(source))
    .map(({ path }) => path);
  const classified = new Set([...auditPaths, ...primitivePaths]);
  assert.equal(
    terminologyPaths.length,
    manifest.terminologyCensus.totalPathCount,
  );
  assert.equal(
    primitivePaths.length,
    manifest.terminologyCensus.primitiveDependencyPathCount,
  );
  assert.equal(
    terminologyPaths.filter((path) => !classified.has(path)).length,
    manifest.terminologyCensus.unrelatedTerminologyPathCount,
  );
});

test("Wave 12 census rejects synthetic surfaces for every sub-scope", () => {
  const synthetic = {
    messaging: [
      "packages/components/messages.js",
      '<section data-component-audit-id="messaging-history-planner-messaging">',
    ],
    history: [
      "apps/example/history-of-changes.vue",
      '<section data-component-audit-id="messaging-history-planner-history">',
    ],
    planner: [
      "packages/styles/planner.css",
      '<section data-component-audit-id="messaging-history-planner-planner">',
    ],
  };
  for (const [name, [path, source]] of Object.entries(synthetic))
    assert.match(`${path}\n${source}`, scopeMatchers[name]);
});

test("Wave 12 does not inherit nested primitive evidence", () => {
  for (const scope of Object.values(manifest.subscopes)) {
    assert.match(scope.primitiveBoundary, /independent|does not certify/i);
    assert.equal(scope.evidence["source-integrity"].startsWith("pass:"), true);
    assert.equal(
      scope.evidence["structural-contract"].startsWith("pass:"),
      true,
    );
  }
});
