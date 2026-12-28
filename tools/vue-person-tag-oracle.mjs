import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
const source = await readFile("shlz-design-source/raw/svg/Tag.svg", "utf8");
for (const [y, width] of [
  [672.5, 192],
  [742.5, 212],
])
  assert.ok(
    source.includes(
      `<rect x="100.5" y="${y}" width="${width}" height="29" rx="14.5" stroke="#E0E0E0"`,
    ),
  );
const target = resolve(process.argv[2] ?? ".");
assert.ok(
  target === process.cwd() ||
    target === resolve("tools/fixtures/vue-person-tag-bad.mjs"),
);
const { ShlzPersonTag } = await import(
  pathToFileURL(
    target === process.cwd() ? resolve("packages/vue/dist/index.js") : target,
  )
);
assert.ok(ShlzPersonTag);
const render = (remove) =>
  renderToString(
    h(ShlzPersonTag, {
      name: "<Anna>",
      avatarSrc: "/user.svg",
      role: "button",
      tabindex: 0,
      remove,
    }),
  );
const plain = await render();
assert.match(plain, /class="shlz-tag shlz-person-tag"/);
assert.match(plain, /<img class="shlz-tag__avatar" src="\/user.svg" alt>/);
assert.match(
  plain,
  /<span class="shlz-person-tag__label">&lt;Anna&gt;<\/span>/,
);
assert.doesNotMatch(plain, /button|tabindex/);
const command = { label: "Remove Anna", iconSrc: "/close.svg" };
for (const key of ["label", "iconSrc"])
  assert.equal(await render({ ...command, [key]: " " }), plain);
const enabled = await render(command);
assert.match(
  enabled,
  /<button class="shlz-tag__remove" type="button" aria-label="Remove Anna"><img class="shlz-tag__icon" src="\/close.svg" alt><\/button>/,
);
assert.match(await render({ ...command, disabled: true }), / disabled/);
