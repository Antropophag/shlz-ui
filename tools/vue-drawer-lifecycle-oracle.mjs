import assert from "node:assert/strict";
import { realpath } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { build } from "vite";

// The failure-proof harness supplies either the candidate root or a compiled
// mutant that omits reconciliation after the native close event.
const root = fileURLToPath(new globalThis.URL("../", import.meta.url));
const target = path.resolve(process.argv[2] ?? root);
const entry = await realpath(
  target === path.resolve(root)
    ? path.join(root, "packages/vue/dist/drawer.js")
    : target,
);
assert.ok(entry.startsWith(root));
assert.equal(process.argv[3] ?? "drawer-reconcile", "drawer-reconcile");
const probe = path.join(root, "drawer-reconciliation-probe.js");
const [result] = await build({
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  configFile: false,
  logLevel: "error",
  build: {
    write: false,
    lib: { entry: probe, name: "probe", formats: ["iife"] },
  },
  plugins: [
    {
      name: "drawer-reconciliation-probe",
      resolveId(id) {
        if (id === probe) return id;
      },
      load(id) {
        if (id === probe)
          return `
      import {createApp,h} from 'vue';
      import {ShlzDrawer} from ${JSON.stringify(entry)};
      window.events=[];
      createApp({render:()=>h(ShlzDrawer,{
        modelValue:true, title:'Review', closeLabel:'Close',
        'onUpdate:modelValue':value=>window.events.push(value),
        onClose:value=>window.events.push(value),
      })}).mount('#app');
    `;
      },
    },
  ],
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  await page.setContent('<main id="app"></main>');
  await page.addScriptTag({ content: result.output[0].code });
  const dialog = page.locator("dialog");
  assert.equal(await dialog.evaluate((node) => node.matches(":modal")), true);
  await page.getByRole("button", { name: "Close" }).click();
  await page.waitForFunction(() => window.events.length >= 2);
  assert.deepEqual(await page.evaluate(() => window.events), [false, ""]);
  assert.equal(
    await dialog.evaluate((node) => node.matches(":modal")),
    true,
    "A rejected close must reopen the dialog",
  );
} finally {
  await browser.close();
}
