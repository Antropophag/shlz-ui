import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-tag.json",
    import.meta.url,
  ),
);
const reactive = (page) => page.locator("#reactive-tag");
const configure = (page, next) =>
  page.evaluate((value) => window.tags.configure(value), next);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("server roots hydrate as non-interactive filled and outlined tags", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  await expect(
    page.locator(
      "#tag-examples .shlz-person-tag, #tag-examples [data-component-audit-id^='person-tag-']",
    ),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      () => window.serverTags.filter((node) => node.isConnected).length,
    ),
  ).toBe(census.occurrences.length);

  const roots = page.locator("#tag-examples .shlz-tag");
  await expect(roots).toHaveCount(manifest.occurrences.length);
  await expect(
    roots.locator("button, a, input, [role], [tabindex]"),
  ).toHaveCount(0);
  for (const root of await roots.all()) {
    await expect(root).toHaveJSProperty("tagName", "SPAN");
    await expect(root).not.toBeFocused();
  }
});

test("reactive content and variant replace stale presentation and hostile attrs", async ({
  page,
}) => {
  let clicks = 0;
  await page.exposeFunction("tagHostileClick", () => clicks++);
  await page.evaluate(() => {
    window.tags.configure({
      label: "Архивный заказ",
      variant: "outlined",
      attrs: {
        role: "button",
        tabindex: 0,
        "aria-pressed": "true",
        onClick: () => window.tagHostileClick(),
        onKeydown: () => window.tagHostileClick(),
        "data-runtime-probe": "safe",
      },
    });
  });
  const root = reactive(page);
  await expect(root).toHaveText("Архивный заказ");
  await expect(root).toHaveClass("shlz-tag shlz-tag--outlined consumer-tag");
  await expect(root).toHaveAttribute("data-runtime-probe", "safe");
  for (const name of ["role", "tabindex", "aria-pressed"])
    await expect(root).not.toHaveAttribute(name);
  await root.evaluate((node) => {
    node.click();
    node.dispatchEvent(
      new globalThis.KeyboardEvent("keydown", { key: "Enter" }),
    );
  });
  expect(clicks).toBe(0);

  await configure(page, { label: "Текущий", variant: "filled", attrs: {} });
  await expect(root).toHaveText("Текущий");
  await expect(root).toHaveClass("shlz-tag consumer-tag");
  await expect(root).not.toHaveAttribute("data-runtime-probe");
  await expect(page.getByText("Архивный заказ", { exact: true })).toHaveCount(
    0,
  );
});

test("source-backed geometry, paint and content width survive narrow stress", async ({
  page,
}) => {
  const filled = page.locator('[data-component-audit-id="vue-tag-filled"]');
  const outlined = page.locator('[data-component-audit-id="vue-tag-outlined"]');
  for (const root of [filled, outlined]) {
    await expect(root).toHaveCSS("min-height", "30px");
    await expect(root).toHaveCSS("padding-left", "12px");
    await expect(root).toHaveCSS("padding-right", "12px");
    await expect(root).toHaveCSS("border-radius", "100px");
    await expect(root).toHaveCSS("font-size", "14px");
    await expect(root).toHaveCSS("line-height", "18px");
  }
  await expect(filled).toHaveCSS("background-color", "rgb(238, 240, 244)");
  await expect(filled).toHaveCSS("border-color", "rgba(0, 0, 0, 0)");
  await expect(outlined).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(outlined).toHaveCSS("border-color", "rgb(209, 216, 223)");
  const tag = reactive(page);
  await configure(page, { label: "Заказ" });
  await expect(tag).toHaveText("Заказ");
  const shortBox = await tag.boundingBox();
  await configure(page, { label: "Заказ передан в производство" });
  await expect(tag).toHaveText("Заказ передан в производство");
  const longBox = await tag.boundingBox();
  expect(longBox.width).toBeGreaterThan(shortBox.width);
  expect(longBox.height).toBe(shortBox.height);

  await page.setViewportSize({ width: 320, height: 800 });
  const narrow = page.locator('[data-component-audit-id="vue-tag-narrow"]');
  const narrowBox = await narrow.boundingBox();
  expect(narrowBox.width).toBeLessThanOrEqual(160);
  expect(narrowBox.height).toBeGreaterThanOrEqual(30);
  expect(
    await page
      .locator("#tag-examples")
      .evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
});

test("repeated conditional mount removes roots without duplication", async ({
  page,
}) => {
  for (let cycle = 0; cycle < 3; cycle++) {
    await page.evaluate(() => window.tags.setMounted(false));
    await expect(reactive(page)).toHaveCount(0);
    await page.evaluate(() => window.tags.setMounted(true));
    await expect(reactive(page)).toHaveCount(1);
  }
  await expectClassifiedComponentOccurrences(page, manifest);
  await expect(page.locator("#tag-examples .shlz-person-tag")).toHaveCount(0);
});
