import assert from "node:assert/strict";
import path from "node:path";
import { realpath } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { build } from "vite";

export async function runDialogLifecycleOracle({
  componentName,
  defaultEntry,
  identity,
  target = process.argv[2],
  suppliedIdentity = process.argv[3],
}) {
  const root = path.resolve(import.meta.dirname, "..");
  const entry = await realpath(
    target ? path.resolve(target) : path.join(root, defaultEntry),
  );
  assert.ok(entry.startsWith(root));
  assert.equal(suppliedIdentity ?? identity, identity);
  const probe = path.join(root, `${identity}-probe.js`);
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
        name: `${identity}-probe`,
        resolveId(id) {
          if (id === probe) return id;
        },
        load(id) {
          if (id !== probe) return;
          return `
            import {createApp,h} from 'vue';
            import {${componentName}} from ${JSON.stringify(entry)};
            window.events=[];
            createApp({render:()=>h(${componentName},{
              modelValue:true, title:'Review', closeLabel:'Close',
              'onUpdate:modelValue':value=>window.events.push(value),
              onClose:value=>window.events.push(value),
            })}).mount('#app');
          `;
        },
      },
    ],
  });
  const script = result.output[0].code;
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    await page.setContent('<main id="app"></main>');
    await page.addScriptTag({ content: script });
    await page.waitForSelector("dialog:modal");
    await page.locator("dialog button").click();
    await page.waitForFunction(() => window.events.length === 2);
    await page.waitForSelector("dialog:modal");
    assert.deepEqual(await page.evaluate(() => window.events), [false, ""]);
  } finally {
    await browser.close();
  }
}
