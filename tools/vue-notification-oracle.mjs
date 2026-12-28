import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
const target = resolve(process.argv[2] ?? ".");
assert.ok(
  target === process.cwd() ||
    target === resolve("tools/fixtures/vue-notification-bad.mjs"),
);
const { ShlzNotification } = await import(
  pathToFileURL(
    target === process.cwd() ? resolve("packages/vue/dist/index.js") : target,
  )
);
assert.ok(ShlzNotification);
const render = (props) =>
  renderToString(
    h(ShlzNotification, {
      spriteUrl: "/sprite.svg",
      title: "<Saved>",
      role: "alert",
      "aria-live": "assertive",
      ...props,
    }),
  );
const plain = await render({
  paint: "danger",
  actionLabel: " ",
  closeLabel: " ",
});
assert.match(plain, /shlz-notification--danger/);
assert.match(plain, /role="status"/);
assert.match(plain, /&lt;Saved&gt;/);
assert.doesNotMatch(plain, /aria-live|role="alert"|button/);
const urgent = await render({
  announcement: "alert",
  actionLabel: "Retry",
  actionDisabled: true,
  closeLabel: "Dismiss",
});
assert.match(urgent, /role="alert".*<\/div><button/s);
assert.equal(urgent.match(/type="button"/g)?.length, 2);
assert.match(urgent, /disabled/);
assert.match(urgent, /aria-label="Dismiss"/);
