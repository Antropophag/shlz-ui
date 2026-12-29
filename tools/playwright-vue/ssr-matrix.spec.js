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

function readClosedOverlays(page) {
  return page.evaluate(() => {
    const closed = (root, trigger, panel) =>
      [...document.querySelectorAll(root)].map(
        (node) =>
          node.querySelector(trigger).getAttribute("aria-expanded") ===
            "false" && node.querySelector(panel).hidden,
      );
    return {
      select: closed(
        "[data-shlz-select]",
        '[role="combobox"]',
        '[role="listbox"]',
      ),
      dropdown: closed("[data-shlz-dropdown]", "button", '[role="menu"]'),
      tooltip: [...document.querySelectorAll('[role="tooltip"]')].map(
        (surface) => surface.hidden,
      ),
    };
  });
}

function expectClosedOverlays(states) {
  for (const [component, instances] of Object.entries(states)) {
    expect(instances.length, component).toBeGreaterThan(0);
    expect(instances, component).toEqual(instances.map(() => true));
  }
}

test("matching hydration retains server elements and IDs", async ({ page }) => {
  const errors = collectHydrationErrors(page);
  let serverOverlays;
  await page.route(
    (url) => url.pathname === "/apps/vue-consumer/client.js",
    async (route) => {
      await page.waitForFunction(() => document.readyState !== "loading");
      serverOverlays = await readClosedOverlays(page);
      await page.evaluate(() => {
        window.serverElements = [...document.querySelectorAll("#app *")].map(
          (node) => ({ node, id: node.id }),
        );
      });
      await route.continue();
    },
  );
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expectClosedOverlays(serverOverlays);
  expectClosedOverlays(await readClosedOverlays(page));
  const changes = await page.evaluate(() => {
    if (!window.serverElements.length) throw new Error("Empty SSR consumer");
    return window.serverElements
      .filter(({ node, id }) => !node.isConnected || node.id !== id)
      .map(({ node, id }) => [node.tagName, node.className, id, node.id]);
  });
  expect(changes).toEqual([]);
  expect(errors).toEqual([]);
});
