import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import {
  contrastRatio,
  textContrastEvidence,
} from "../playwright/text-contrast.js";

async function expectReadable(locator) {
  const { color, background } = await textContrastEvidence(locator);
  const opacity = await locator.evaluate((node) =>
    Number(window.getComputedStyle(node).opacity),
  );
  const foreground = color
    .match(/[\d.]+/g)
    .slice(0, 3)
    .map(Number);
  expect(
    contrastRatio([...foreground, opacity], background),
  ).toBeGreaterThanOrEqual(4.5);
}
async function expectRetryPaint(retry) {
  await expect(retry).toHaveCSS("background-color", "rgb(238, 240, 244)");
  await expectReadable(retry);
}
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-notification.json",
    import.meta.url,
  ),
);
const save = (page) =>
  page.locator('[data-component-audit-id="vue-notification-save"]');

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
  await expectClassifiedComponentOccurrences(page, manifest);
  expect(
    await page.evaluate(
      () =>
        window.serverNotifications.filter((node) => node.isConnected).length,
    ),
  ).toBe(2);
});

test("local save feedback: keyboard, live content, native controls and focus return", async ({
  page,
}) => {
  const root = save(page);
  await expect(root.getByRole("alert")).toHaveText("Ошибка записи");
  await expect(root.getByRole("alert").locator("button")).toHaveCount(0);
  const retry = root.getByRole("button", { name: "Повторить" });
  const close = root.getByRole("button", { name: "Закрыть сообщение" });
  await expect(retry).toHaveAttribute("type", "button");
  await expect(close).toHaveAttribute("type", "button");
  await expect(root).toHaveCSS("background-color", "rgb(204, 31, 31)");
  await expectReadable(root.locator(".shlz-notification__title"));
  await retry.focus();
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await expect(close).toHaveCSS("outline-width", "2px");
  await page.keyboard.press("Shift+Tab");
  await expect(retry).toBeFocused();
  await expect(retry).toHaveCSS("outline-style", "solid");
  await expectRetryPaint(retry);
  await page.keyboard.press("Enter");
  await expect(root.getByRole("status")).toHaveText("Профиль сохранён");
  await expect(root.getByRole("alert")).toHaveCount(0);
  await expect(retry).toHaveCount(0);
  await expect(root).toHaveCSS("background-color", "rgb(11, 22, 35)");
  await expectReadable(root.locator(".shlz-notification__title"));
  await expect(root).toHaveCSS("width", "384px");
  await expect(root).toHaveCSS("height", "58px");
  await expect(root).toHaveCSS("border-radius", "29px");
  await expect(root.locator("svg[aria-hidden=true]")).toHaveCount(2);
  for (const svg of await root.locator("svg").all())
    await expect
      .poll(() => svg.evaluate((node) => node.getBBox().width))
      .toBeGreaterThan(0);
  await close.press("Space");
  await expect(root).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Сохранение профиля · 1" }),
  ).toBeFocused();
});
test("pointer action and close remain consumer owned", async ({ page }) => {
  const root = save(page);
  const retry = root.locator(".shlz-notification__action");
  await expectRetryPaint(retry);
  await retry.hover();
  expect(await retry.evaluate((node) => node.matches(":hover"))).toBe(true);
  await expectRetryPaint(retry);
  await page.mouse.down();
  expect(await retry.evaluate((node) => node.matches(":active"))).toBe(true);
  await expectRetryPaint(retry);
  await expect(retry).toHaveCSS("min-width", "79px");
  await page.mouse.up();
  await expect(root.getByRole("status")).toBeVisible();
  await root.locator(".shlz-notification__close").click();
  await expect(root).toHaveCount(0);
});
test("320px long light feedback wraps without clipping and keeps disabled semantics", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const stress = page.locator(".shlz-notification--light");
  await expect(stress.getByRole("button")).toBeDisabled();
  await expect(stress).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expectReadable(stress.locator(".shlz-notification__title"));
  await expectReadable(stress.locator(".shlz-notification__message"));
  await expect(stress.locator(".shlz-notification__message")).toHaveText(
    "ДлинноеОписание".repeat(8),
  );
  for (const size of [14, 21]) {
    await stress.evaluate((node, value) => {
      node.style.fontSize = `${value}px`;
      node.style.lineHeight = "1.4";
    }, size);
    expect(
      await stress.evaluate(
        (node) =>
          node.scrollWidth <= node.clientWidth &&
          node.getBoundingClientRect().right <= window.innerWidth,
      ),
    ).toBe(true);
  }
});
