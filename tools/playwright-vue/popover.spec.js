import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-popover.json",
    import.meta.url,
  ),
);
const api = (page, method, value) =>
  page.evaluate(
    ([name, argument]) => window.popoverExperience[name](argument),
    [method, value],
  );
const read = (page) => page.evaluate(() => window.popoverExperience.read());

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("retains SSR nodes and classifies every Vue Popover occurrence", async ({
  page,
}) => {
  const expectedRootCount = manifest.occurrences.length;
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(census.occurrences).toHaveLength(expectedRootCount);
  expect(
    await page.evaluate(
      () => window.serverPopovers.filter((node) => node.isConnected).length,
    ),
  ).toBe(expectedRootCount);
  const trigger = page.getByRole("button", { name: "Действия с заказом" });
  await expect(trigger).toHaveAttribute("aria-controls", "booking-popover");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#booking-popover")).toBeHidden();
  for (const node of await page.locator("[data-shlz-popover]").all()) {
    await expect(node.locator("button[data-vue-popover-done]")).toHaveCount(1);
    await expect(node.locator("xpath=preceding-sibling::*[1]")).toHaveAttribute(
      "data-shlz-popover-trigger",
      await node.getAttribute("id"),
    );
  }
  const errors = collectHydrationErrors(page);
  await page.goto("/?openPopover");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
  const association = await page.evaluate(() => {
    const { trigger, panel, hidden, id } = window.serverPopoverState.find(
      ({ panel }) =>
        panel.dataset.componentAuditId === "vue-popover-booking-consumer",
    );
    return {
      hidden,
      id,
      connected: trigger.isConnected && panel.isConnected,
      retained: panel.id === id && trigger.getAttribute("aria-controls") === id,
    };
  });
  expect(association).toEqual({
    hidden: false,
    id: expect.stringMatching(/^shlz-popover-/),
    connected: true,
    retained: true,
  });
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  const openPanel = page.locator(
    '[data-component-audit-id="vue-popover-booking-consumer"]',
  );
  await expect(openPanel).toBeVisible();
  expect((await read(page)).edits).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(openPanel).toBeHidden();
  expect((await read(page)).edits).toEqual([false]);
});

test("accepts and rejects controlled requests without duplicate edits", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Действия с заказом" });
  const panel = page.locator("#booking-popover");
  await trigger.click();
  await expect(panel).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect((await read(page)).edits).toEqual([true]);

  await api(page, "setOpen", false);
  await expect(panel).toBeHidden();
  expect((await read(page)).edits).toEqual([true]);

  await api(page, "setAcceptRequests", false);
  await trigger.click();
  await expect(panel).toBeHidden();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect((await read(page)).edits).toEqual([true, true]);
  await api(page, "setOpen", true);
  await expect(panel).toBeVisible();
  const markedClose = await panel.evaluateHandle((node) => {
    const button = document.createElement("button");
    button.dataset.shlzPopoverClose = "";
    button.textContent = "Close panel";
    node.append(button);
    return button;
  });
  await markedClose.asElement().click();
  await expect(panel).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  expect((await read(page)).edits).toEqual([true, true, false]);
});

test("reacts to content, placement, offset and disabled props", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Действия с заказом" });
  await trigger.evaluate((node) => node.scrollIntoView({ block: "center" }));
  await api(page, "setOpen", true);
  const panel = page.locator("#booking-popover");
  await expect(panel).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toHaveAttribute("data-placement", "bottom-start");
  const before = await panel.boundingBox();
  await api(page, "setNote", "Обновлённое очень длинное содержимое заказа");
  await expect(trigger).toHaveAttribute("data-note", /Обновлённое/);
  await expect(panel).toHaveAttribute("data-current-note", /Обновлённое/);
  await expect(panel).toContainText(/Обновлённое/);
  await page.evaluate(() =>
    window.popoverExperience.setPlacement("top-end", 16),
  );
  await expect(page.locator("#booking-summary")).toHaveText(/Обновлённое/);
  await expect(trigger).toHaveAttribute(
    "data-shlz-popover-placement",
    "top-end",
  );
  await expect(trigger).toHaveAttribute("data-shlz-popover-offset", "16");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute("data-placement", "top-end");
  expect((await panel.boundingBox()).y).toBeLessThan(before.y);
  expect(
    await page.evaluate(() =>
      window.serverPopoverState.every(
        ({ panel, trigger }) => panel.isConnected && trigger.isConnected,
      ),
    ),
  ).toBe(true);
  expect((await read(page)).edits).toEqual([]);
  await api(page, "setOpen", false);
  await expect(panel).toBeHidden();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await api(page, "setDisabled", true);
  await expect(trigger).toBeDisabled();
  await expect(trigger).toHaveCSS("cursor", "not-allowed");
  await expect(trigger).toHaveCSS("color", "rgb(147, 156, 165)");
  await expect(trigger).toHaveCSS("background-color", "rgb(238, 240, 244)");
  await trigger.press("Space");
  expect((await read(page)).edits).toEqual([]);
});

async function expectKeyboardFocus(trigger) {
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveCSS("outline-style", "solid");
  await expect(trigger).toHaveCSS("outline-color", "rgb(37, 61, 152)");
  await expect(trigger).toHaveCSS("outline-offset", "2px");
  expect(
    await trigger.evaluate((node) =>
      window
        .getComputedStyle(node)
        .getPropertyValue("--shlz-semantic-border-width-icon")
        .trim(),
    ),
  ).toBe("1.5px");
}

test("dismisses once and follows the focus restoration policy", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Действия с заказом" });
  const panel = page.locator("#booking-popover");
  await trigger.focus();
  await trigger.press("Enter");
  await expectKeyboardFocus(trigger);
  await panel.getByRole("button", { name: "Готово" }).press("Enter");
  await expect(panel).toBeHidden();
  await expectKeyboardFocus(trigger);
  await trigger.press("Space");
  await expect(panel).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expectKeyboardFocus(trigger);
  await trigger.hover();
  await expect(trigger).toHaveCSS("color", "rgb(37, 61, 152)");
  await page.mouse.down();
  await expect(trigger).toHaveCSS("color", "rgb(22, 39, 115)");
  await expect(trigger).toHaveCSS("background-color", "rgb(223, 226, 240)");
  await page.mouse.up();
  await expect(panel).toBeVisible();
  await page.locator("h1").click();
  await expect(panel).toBeHidden();
  await expect(trigger).not.toBeFocused();
  await expect(trigger).toHaveCSS("outline-style", "none");
  await expect(trigger).toHaveCSS("color", "rgb(11, 22, 35)");
  await expect(trigger).toHaveCSS("background-color", "rgb(238, 240, 244)");
  expect((await read(page)).edits).toEqual([
    true,
    false,
    true,
    false,
    true,
    false,
  ]);
});

test("closes only the latest open Popover on each Escape", async ({ page }) => {
  const top = page.locator('button[aria-controls="vue-popover-top"]');
  const bottom = page.locator('button[aria-controls="vue-popover-bottom"]');
  await api(page, "setMatrixOpen", ["top", "bottom"]);
  await expect(page.locator("#vue-popover-top")).toBeVisible();
  await expect(page.locator("#vue-popover-bottom")).toBeVisible();
  await expect(top).toHaveAttribute("aria-expanded", "true");
  await expect(bottom).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(page.locator("#vue-popover-bottom")).toBeHidden();
  await expect(page.locator("#vue-popover-top")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#vue-popover-top")).toBeHidden();
});

test("covers every preferred placement with real open positioning", async ({
  page,
}) => {
  for (const preferred of [
    "top",
    "top-start",
    "top-end",
    "right",
    "right-start",
    "right-end",
    "bottom",
    "bottom-start",
    "bottom-end",
    "left",
    "left-start",
    "left-end",
  ]) {
    await page.getByRole("button", { name: preferred, exact: true }).click();
    const panel = page.locator(`#vue-popover-${preferred}`);
    await expect(panel).toBeVisible();
    await expect(panel).toHaveAttribute(
      "data-placement",
      /^(top|right|bottom|left)(-(start|end))?$/,
    );
    const box = await panel.boundingBox();
    const viewport = page.viewportSize();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
    await page.keyboard.press("Escape");
  }
});

test("preserves source paint and remains usable at a narrow edge", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const trigger = page.getByRole("button", { name: "Край и прокрутка" });
  await trigger.click();
  const panel = page.locator("#vue-popover-edge");
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute(
    "data-placement",
    /^(top|right|bottom|left)(-(start|end))?$/,
  );
  await expect(panel).toHaveCSS("border-radius", "12px");
  await expect(panel).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(panel).toHaveCSS("width", "236px");
  expect((await textContrastEvidence(panel)).ratio).toBeGreaterThanOrEqual(4.5);
  const box = await panel.boundingBox();
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  await page.locator("#vue-popover-edge-scroll").evaluate((node) => {
    node.scrollLeft = node.scrollWidth;
    node.scrollTop = node.scrollHeight;
  });
  await expect(panel).toBeVisible();
  await expect
    .poll(async () => {
      const scrolledBox = await panel.boundingBox();
      return (
        scrolledBox !== null &&
        scrolledBox.x >= 0 &&
        scrolledBox.x + scrolledBox.width <= 320
      );
    })
    .toBe(true);
});

test("destroys conditional instances and remounts one interaction path", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Условный Popover" });
  await trigger.click();
  await expect(page.locator("#vue-popover-lifecycle")).toBeVisible();
  await api(page, "toggleMount");
  await page.keyboard.press("Escape");
  await api(page, "toggleMount");
  const remounted = page.getByRole("button", { name: "Условный Popover" });
  await remounted.click();
  await expect(page.locator("#vue-popover-lifecycle")).toBeVisible();
  expect((await read(page)).lifecycleOpen).toBe(true);
});
