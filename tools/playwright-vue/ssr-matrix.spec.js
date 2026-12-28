import { expect, test } from "@playwright/test";
import { renderToString } from "vue/server-renderer";
import { collectHydrationErrors } from "./hydration.js";

test("public Vue exports render in isolated server requests", async () => {
  expect("window" in globalThis).toBe(false);
  expect("document" in globalThis).toBe(false);
  const { defineTooltipProps, ...components } = await import("@shlz/vue");
  expect(defineTooltipProps).toBeInstanceOf(Function);
  const { createConsumer } = await import("../../apps/vue-consumer/app.js");

  async function render(openPopover) {
    const app = createConsumer(false, openPopover);
    const rendered = new Set();
    app.mixin({
      created() {
        rendered.add(this.$.type);
      },
    });
    const html = await renderToString(app);
    const missing = Object.keys(components).filter(
      (name) => !rendered.has(components[name]),
    );
    expect(missing).toEqual([]);
    return html;
  }

  const [closed, open] = await Promise.all([render(false), render(true)]);
  expect(closed).toContain('id="booking-popover"');
  expect(open).not.toContain('id="booking-popover"');
  expect(open).toContain('id="shlz-popover-');
  expect(await render(false)).toBe(closed);
  expect(await render(true)).toBe(open);
});

test("matching hydration retains server elements and IDs", async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.route("**/apps/vue-consumer/client.js", async (route) => {
    await page.waitForFunction(() => document.readyState !== "loading");
    await page.evaluate(() => {
      window.serverElements = [...document.querySelectorAll("#app *")].map(
        (node) => ({ node, id: node.id }),
      );
    });
    await route.continue();
  });
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  const changes = await page.evaluate(() => {
    if (!window.serverElements.length) throw new Error("Empty SSR consumer");
    return window.serverElements
      .filter(({ node, id }) => !node.isConnected || node.id !== id)
      .map(({ node, id }) => [node.tagName, node.className, id, node.id]);
  });
  expect(changes).toEqual([]);
  expect(errors).toEqual([]);
});
