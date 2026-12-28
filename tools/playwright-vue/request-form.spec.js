import { collectHydrationErrors } from "./hydration.js";
import { expect, test } from "@playwright/test";

test("request form hydrates, submits successful controls and remounts routing", async ({
  page,
}) => {
  const warnings = collectHydrationErrors(page);
  await page.goto("/");
  await expect
    .poll(() => page.evaluate(() => window.consumerHydrated))
    .toBe(true);
  const form = page.getByRole("form", { name: "Заявка" });
  const subject = form.getByRole("textbox", { name: "Тема заявки" });
  const select = form.getByRole("combobox", { name: /Получатель заявки/ });
  const result = form.getByRole("status");
  await expect(subject).toBeVisible();
  expect(
    await page.evaluate(() =>
      window.serverRequestControls.map((node) => node.isConnected),
    ),
  ).toEqual(Array(6).fill(true));
  await form.getByRole("button", { name: "Отправить заявку" }).click();
  await expect(subject).toBeFocused();
  await expect(result).toBeEmpty();
  await subject.fill("Запрос");
  await subject.press("Tab");
  await expect(select).toBeFocused();
  await select.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(select).toHaveText("Отдел продаж");
  await subject.press("Enter");
  await expect(result).toHaveText("Запрос — Отдел продаж");
  await form.getByRole("button", { name: "Без получателя" }).click();
  await expect(select).toHaveCount(0);
  expect(
    await form.evaluate((node) =>
      Object.fromEntries(new globalThis.FormData(node)),
    ),
  ).toEqual({ subject: "Запрос" });
  await form.getByRole("button", { name: "Отправить заявку" }).click();
  await expect(result).toHaveText("Запрос");
  await form.getByRole("button", { name: "Указать получателя" }).click();
  await expect(select).toHaveText("Отдел продаж");
  await select.press("ArrowDown");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(select).toHaveText("Сервис");
  await page.setViewportSize({ width: 320, height: 800 });
  await subject.fill("Тема".repeat(60));
  await form.getByRole("button", { name: "Обновить список" }).click();
  await expect(select).toContainText("Региональный");
  await select.press("Enter");
  await expect(form.getByRole("listbox")).toBeVisible();
  await expect(select).toHaveCSS("height", "40px");
  await page.keyboard.press("Escape");
  await subject.press("Enter");
  await expect(result).toContainText("Региональный");
  expect(
    await form.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  await form.getByRole("button", { name: "Без получателя" }).click();
  await form.getByRole("button", { name: "Сбросить заявку" }).press("Space");
  await expect(select).toHaveText("Сервис");
  await expect(subject).toHaveValue("");
  await expect(result).toBeEmpty();
  expect(warnings).toEqual([]);
});
