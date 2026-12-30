import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { URL } from "node:url";
import { iconGeometryHash } from "../lib/icon-geometry.mjs";
import { readZipEntry } from "../lib/source-zip.mjs";

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url));
const json = (file) => JSON.parse(read(file));
const basic = "shlz-design-source/raw/svg/UI Kit – Basic elements";

// Only a single, ID-only Figma wrapper around unreferenced paths is disposable.
function standaloneExport(svg, name) {
  const lines = svg.split("\n");
  if (
    lines[1] !== `<g id="${name}">` ||
    svg.includes("url(") ||
    svg.includes("href=")
  )
    return null;
  const end = lines.indexOf("</g>");
  if (
    end < 3 ||
    lines[end + 1] !== "</svg>" ||
    !lines.slice(2, end).every((line) => /^<path [^<>]+\/>$/.test(line))
  )
    return null;
  return [
    lines[0],
    ...lines
      .slice(2, end)
      .map((line) => line.replace(/^<path id="[^"]+" /, "<path ")),
    ...lines.slice(end + 1),
  ].join("\n");
}

test("Basic sidebar originals uniquely identify standalone unresolved Icons exports", () => {
  const { records } = json(
    "docs/component-audits/source-library-coverage.json",
  );
  const unresolved = records.filter((r) => r.disposition === "unresolved");
  const icons = unresolved
    .map((r) => r.identity)
    .filter((i) => i.hierarchyPath[1] === "Icons");
  const standalone = icons.filter((i) => i.kind === "COMPONENT");
  assert.equal(standalone.length, 102);
  const archive = read(`${basic}.zip`);
  const components = json("design-source-index/components.json").components;
  const exports = standalone.map((identity) => {
    const [component] = components.filter(
      (c) =>
        c.sourceArchive === identity.sourceArchive &&
        c.figmaNodeId === identity.figmaNodeId,
    );
    assert.equal(component.sourceArchive, `${basic}.zip`);
    const manifest = JSON.parse(readZipEntry(archive, component.archiveEntry));
    assert.equal(manifest.figmaNodeId, identity.figmaNodeId);
    assert.equal(manifest.originalName, identity.name);
    assert.equal(manifest.exported, true);
    return {
      ...identity,
      svg: readZipEntry(
        archive,
        component.archiveEntry.replace(/manifest\.json$/, manifest.filename),
      ).toString(),
    };
  });
  const manifest = json("packages/icons/normalized/manifest.json");
  const matches = {};
  for (const variant of manifest.flatMap((icon) => icon.variants)) {
    for (const source of variant.sources ?? []) {
      if (!source.path.startsWith(`${basic}/icons/sidebar/`)) continue;
      const raw = read(source.path);
      assert.equal(
        createHash("sha256").update(raw).digest("hex"),
        source.sha256,
      );
      assert.equal(iconGeometryHash(raw.toString()), variant.geometrySha256);
      assert.equal(
        iconGeometryHash(
          read(
            `packages/icons/normalized/${variant.normalizedPath}`,
          ).toString(),
        ),
        variant.geometrySha256,
      );
      const svg = standaloneExport(raw.toString(), source.name);
      const hits = exports.filter(
        (item) => item.name === source.name && item.svg === svg,
      );
      assert.ok(!Object.hasOwn(matches, variant.normalizedPath));
      matches[variant.normalizedPath] =
        hits.length === 1 ? hits[0].figmaNodeId : null;
    }
  }
  assert.deepEqual(matches, {
    "sidebar/ai-brain-network.svg": "165:50497",
    "sidebar/bar-chart-square-plus.svg": "164:48219",
    "sidebar/chevron-left-duo.svg": "155:46381",
    "sidebar/chevron-right-duo.svg": "159:46935",
    "sidebar/circle-grid-interface-sidebar.svg": "159:46972",
    "sidebar/cloud-refresh.svg": "159:47248",
    "sidebar/data-set.svg": "160:47655",
    "sidebar/delivery-4.svg": "160:47675",
    "sidebar/docs.svg": "160:47830",
    "sidebar/document-paper-2-lines.svg": "160:47862",
    "sidebar/graph.svg": "155:46411",
    "sidebar/icon-32-uncertain.svg": "262:22920",
    "sidebar/logout.svg": null,
    "sidebar/setting.svg": "155:46439",
    "sidebar/setting-tool-circle.svg": null,
    "sidebar/user-sidebar.svg": null,
  });
});
