import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { readZipEntry } from "./lib/source-zip.mjs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
const target = resolve(process.argv[2] ?? ".");
assert.ok(
  target === process.cwd() ||
    target === resolve("tools/fixtures/vue-snackbar-bad.mjs"),
);
const { ShlzSnackbar } = await import(
  pathToFileURL(
    target === process.cwd() ? resolve("packages/vue/dist/index.js") : target,
  )
);
const render = (props) =>
  renderToString(
    h(ShlzSnackbar, {
      open: true,
      title: "<Sent>",
      spriteUrl: "/sprite.svg",
      role: "alert",
      "aria-live": "assertive",
      actionLabel: " ",
      closeLabel: " ",
      ...props,
    }),
  );
assert.equal(await render({ open: false }), "<!---->");
const archive = await readFile(
  "shlz-design-source/raw/svg/UI Kit – Basic elements.zip",
);
for (let number = 0; number <= 5; number++) {
  const source = readZipEntry(
    archive,
    `components/Snackbar/variants/Number=${number}.svg`,
  ).toString("utf8");
  const [, path] = source.match(
    /fill-rule="evenodd" clip-rule="evenodd" d="([^"]+)"/,
  );
  const html = await render({ number });
  assert.ok(html.includes(`d="${path}"`), `source frame ${number}`);
  assert.ok(html.includes(`<span>${number}</span>`));
  assert.match(html, /role="status".*&lt;Sent&gt;/);
  assert.doesNotMatch(html, /aria-live|role="alert"|button/);
}
const commands = await render({
  announcement: "alert",
  actionLabel: "Undo",
  actionDisabled: true,
  closeLabel: "Dismiss",
});
assert.match(
  commands,
  /data-snackbar-number="5".*role="alert".*<\/div><button/s,
);
assert.equal(commands.match(/type="button"/g)?.length, 2);
assert.match(commands, /disabled/);
assert.match(commands, /aria-label="Dismiss"/);
