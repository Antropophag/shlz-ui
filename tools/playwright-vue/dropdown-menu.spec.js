import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-dropdown-menu.json",
    import.meta.url,
  ),
);
const root = (page, name = "reactive") =>
  page.locator(`[data-component-audit-id="vue-dropdown-menu-${name}"]`);
const trigger = (page, name) => root(page, name).getByRole("button");
const menu = (page, name) => root(page, name).locator('[role="menu"]');
const read = (page) => page.evaluate(() => window.dropdownMenu.read());
const configure = (page, props) =>
  page.evaluate((value) => window.dropdownMenu.configure(value), props);
const contrast = async (node) =>
  expect((await textContrastEvidence(node)).ratio).toBeGreaterThanOrEqual(4.5);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("classifies roots and hydrates stable native controls without replacing SSR nodes", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  console.log("Vue Dropdown Menu census", JSON.stringify(census));
  const ids = await page.evaluate(() =>
    window.serverDropdownMenus.map(({ root, trigger, menu, id }) =>
      root.isConnected &&
      trigger.isConnected &&
      menu.isConnected &&
      menu.hidden &&
      menu.id === id &&
      trigger.getAttribute("aria-controls") === id
        ? id
        : null,
    ),
  );
  expect(ids).toHaveLength(census.occurrences.length);
  expect(ids.every(Boolean)).toBe(true);
  expect(new Set(ids).size).toBe(ids.length);
  expect(
    await root(page).evaluate((node) => {
      const { trigger, menu } = window.dropdownMenu.controls();
      return (
        trigger === node.querySelector("button") &&
        menu === node.querySelector('[role="menu"]')
      );
    }),
  ).toBe(true);
  await expect(trigger(page)).toHaveAttribute("aria-haspopup", "menu");
  await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
  await expect(trigger(page)).toHaveAttribute("type", "button");
  await trigger(page).click();
  await expect(menu(page)).toHaveAccessibleName("Команды");
  for (const item of await menu(page).getByRole("menuitem").all()) {
    await expect(item).toHaveAttribute("type", "button");
    await expect(item).toHaveAttribute("tabindex", "-1");
  }
});

test("application actions replace order commands and never submit", async ({
  page,
}) => {
  const button = trigger(page, "order");
  await button.click();
  await menu(page, "order").getByRole("menuitem", { name: "В архив" }).click();
  await expect(button).toBeFocused();
  await expect(page.locator("#order-state")).toHaveText("В архиве");
  await page.keyboard.press("Space");
  await expect(
    menu(page, "order").getByRole("menuitem", { name: "Восстановить" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#order-state")).toHaveText("Активен");
  await expect(button).toBeFocused();
  await expect(menu(page, "order")).toBeHidden();
  expect(await read(page)).toEqual({
    commands: ["archive", "restore"],
    submissions: 0,
  });
});

test("wraps, skips disabled rows, restores focus and activates once per key", async ({
  page,
}) => {
  const button = trigger(page);
  const first = menu(page).getByRole("menuitem", { name: "Открыть" });
  const last = menu(page).getByRole("menuitem", { name: "Копировать" });
  await button.press("ArrowUp");
  await expect(last).toBeFocused();
  for (const [key, target] of [
    ["ArrowDown", first],
    ["ArrowDown", last],
    ["Home", first],
    ["End", last],
    ["ArrowUp", first],
    ["ArrowUp", last],
  ]) {
    await page.keyboard.press(key);
    await expect(target).toBeFocused();
  }
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await expect(menu(page)).toBeHidden();
  for (const key of ["Enter", "Space"]) {
    await page.keyboard.press(key);
    await expect(first).toBeFocused();
    await page.keyboard.press(key);
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute("aria-expanded", "false");
  }
  expect(await read(page)).toEqual({
    commands: ["open", "open"],
    submissions: 0,
  });
});

test("pointer toggle, outside dismissal and Tab preserve normal focus order", async ({
  page,
}) => {
  const button = trigger(page);
  await button.click();
  await expect(button).toBeFocused();
  await expect(menu(page)).toBeVisible();
  await button.click();
  await expect(menu(page)).toBeHidden();
  await button.press("ArrowDown");
  await trigger(page, "order").click();
  await expect(menu(page)).toBeHidden();
  await expect(trigger(page, "order")).toBeFocused();
  await trigger(page, "order").press("Escape");
  for (const keyboard of [false, true]) {
    if (keyboard) await button.press("ArrowDown");
    else await button.click();
    await page.keyboard.press("Tab");
    await expect(menu(page)).toBeHidden();
    await expect(trigger(page, "reports")).toBeFocused();
  }
  expect((await read(page)).commands).toEqual([]);
});

test("reactive keyed moves and availability recover focus without stale commands", async ({
  page,
}) => {
  const button = trigger(page);
  await button.press("ArrowDown");
  const items = [
    { id: "copy", label: "Копия" },
    { id: "open", label: "Просмотр", current: true },
    { id: "new", label: "Создать" },
  ];
  await configure(page, { label: "Файл", items });
  await expect(button).toHaveText("Файл");
  await expect(menu(page)).toHaveAccessibleName("Файл");
  const renamed = menu(page).getByRole("menuitem", { name: "Просмотр" });
  await expect(renamed).toBeFocused();
  await expect(renamed.locator("span")).toHaveText("Просмотр");
  await expect(renamed).toHaveAttribute("aria-current", "true");
  const removed = await renamed.elementHandle();
  await configure(page, { items: [items[0], items[2]] });
  await removed.evaluate((node) => node.click());
  await expect(
    menu(page).getByRole("menuitem", { name: "Копия" }),
  ).toBeFocused();
  await configure(page, { items: [{ ...items[0], disabled: true }, items[2]] });
  await expect(
    menu(page).getByRole("menuitem", { name: "Создать" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button).toBeFocused();
  for (const change of [
    { disabled: true },
    { items: [] },
    { items: [{ ...items[2], disabled: true }] },
  ]) {
    await button.press("ArrowUp");
    await configure(page, change);
    await expect(button).toBeDisabled();
    await expect(button).toHaveCSS("color", "rgb(147, 156, 165)");
    await expect(button).toHaveCSS("background-color", "rgb(238, 240, 244)");
    await expect(button).toHaveCSS("cursor", "not-allowed");
    await expect(menu(page)).toBeHidden();
    await button.evaluate((node) => node.click());
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await trigger(page, "reports").focus();
    await configure(page, { items, disabled: false });
    await expect(trigger(page, "reports")).toBeFocused();
  }
  expect(
    await page.evaluate(() =>
      window.serverDropdownMenus.every(
        ({ trigger, menu }) => trigger.isConnected && menu.isConnected,
      ),
    ),
  ).toBe(true);
  expect((await read(page)).commands).toEqual(["new"]);
});

test("real opened, hover, active, focus-visible, current and disabled paint", async ({
  page,
}) => {
  const button = trigger(page);
  await button.hover();
  await expect(button).toHaveCSS("width", "200px");
  await expect(button).toHaveCSS("height", "36px");
  await expect(button).toHaveCSS("color", "rgb(37, 61, 152)");
  await contrast(button);
  await page.mouse.down();
  await expect(button).toHaveCSS("color", "rgb(22, 39, 115)");
  await expect(button).toHaveCSS("background-color", "rgb(223, 226, 240)");
  await contrast(button);
  await page.mouse.up();
  const surface = menu(page);
  await expect(surface).toHaveCSS("width", "200px");
  await expect(surface).toHaveCSS("height", "140px");
  await expect(surface).toHaveCSS("border-radius", "12px");
  await expect(surface).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(surface).toHaveCSS("padding-top", "10px");
  const first = surface.getByRole("menuitem").first();
  const current = surface.getByRole("menuitem").last();
  const disabled = surface.getByRole("menuitem").nth(1);
  const highlight = "rgb(238, 240, 244)";
  await expect(current).toHaveAttribute("aria-current", "true");
  await expect(current).toHaveCSS("background-color", highlight);
  await contrast(current);
  await expect(disabled).toBeDisabled();
  await expect(disabled).toHaveAttribute("aria-disabled", "true");
  await expect(disabled).toHaveCSS("opacity", "0.5");
  await disabled.evaluate((node) => node.click());
  await expect(first).toHaveCSS("height", "40px");
  await first.hover();
  await expect(first).toHaveCSS("background-color", highlight);
  await contrast(first);
  await page.mouse.down();
  expect(await first.evaluate((node) => node.matches(":active"))).toBe(true);
  await expect(first).toHaveCSS("background-color", highlight);
  await contrast(first);
  await page.mouse.up();
  await page.mouse.move(0, 0);
  await button.press("ArrowDown");
  await expect(first).toBeFocused();
  await expect(first).toHaveCSS("outline-style", "solid");
  await expect(first).toHaveCSS("outline-color", "rgb(37, 61, 152)");
  await expect(first).toHaveCSS("background-color", highlight);
  await contrast(first);
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline-color", "rgb(37, 61, 152)");
  await expect(button).toHaveCSS("outline-style", "solid");
  await contrast(button);
  expect((await read(page)).commands).toEqual(["open"]);
});

test("320px long content and scroll boundary retain the final command", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const button = trigger(page, "reports");
  await button.press("ArrowDown");
  const surface = menu(page, "reports");
  const region = surface.locator(".shlz-dropdown__scroll-region");
  await expect(surface).toHaveCSS("height", "340px");
  await expect(region).toHaveCSS("height", "320px");
  await expect(surface.locator(".shlz-dropdown__scrollbar")).toHaveCSS(
    "width",
    "6px",
  );
  const box = await surface.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(
    await region.evaluate(
      (node) =>
        node.scrollWidth === node.clientWidth &&
        node.scrollHeight > node.clientHeight,
    ),
  ).toBe(true);
  expect(
    (await region.getByRole("menuitem").first().boundingBox()).height,
  ).toBeGreaterThan(40);
  await page.keyboard.press("End");
  await expect(region.getByRole("menuitem").last()).toBeFocused();
  expect(await region.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  await page.keyboard.press("Enter");
  await expect(button).toBeFocused();
  expect((await read(page)).commands).toEqual(["report-13"]);
});

test("unmount retires open controls and remount restores only one command path", async ({
  page,
}) => {
  for (let i = 0; i < 3; i++) {
    await trigger(page).press("ArrowDown");
    await page.evaluate(() => {
      const { trigger, menu } = window.dropdownMenu.controls();
      window.retired = { trigger, menu };
      window.dropdownMenu.mount(false);
    });
    await expect(root(page)).toHaveCount(0);
    expect(
      await page.evaluate(() => {
        const { trigger, menu } = window.retired;
        trigger.click();
        menu.querySelector("button").click();
        return (
          !trigger.isConnected &&
          menu.hidden &&
          trigger.getAttribute("aria-expanded") === "false"
        );
      }),
    ).toBe(true);
    await page.evaluate(() => window.dropdownMenu.mount(true));
    await trigger(page).press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(trigger(page)).toBeFocused();
  }
  expect((await read(page)).commands).toEqual(["open", "open", "open"]);
});
