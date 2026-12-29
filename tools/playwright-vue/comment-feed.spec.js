import { expect, test } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  inspectComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-comment-feed.json",
    import.meta.url,
  ),
);
const root = (page) => page.locator("#ticket-comments");
const button = (page, name) =>
  root(page).getByRole("button", { name, exact: true });
async function contrast(node) {
  expect((await textContrastEvidence(node)).ratio).toBeGreaterThanOrEqual(4.5);
}
async function activate(page, name, key) {
  const target = button(page, name);
  await target.scrollIntoViewIfNeeded();
  await target.hover();
  await expect(target).toHaveCSS("background-color", "rgb(244, 246, 249)");
  await contrast(target);
  await page.mouse.down();
  await expect(target).toHaveCSS("box-shadow", /inset/);
  await contrast(target);
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await target.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(target).toBeFocused();
  await expect(target).toHaveCSS("outline-width", "2px");
  await contrast(target);
  await page.keyboard.press(key);
}
test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
});
test("ticket list hydrates in place with compact files, optional content and readable text", async ({
  page,
}) => {
  const errors = collectHydrationErrors(page);
  await page.reload();
  await page.waitForFunction(() => window.consumerHydrated);
  expect(await inspectComponentOccurrences(page, manifest)).toEqual({
    occurrences: ["comment-feed-vue-ticket"],
    unclassifiedLegacy: [],
    diagnosticLegacy: 0,
  });
  expect(
    await page.evaluate(() => {
      const live = document.querySelectorAll(
        "#ticket-comments :is(ol,li,article,button,textarea)",
      );
      return (
        live.length === 10 &&
        live.length === window.serverComments.length &&
        window.serverComments.every((node, i) => node === live[i])
      );
    }),
  ).toBe(true);
  const ticket = root(page),
    list = ticket.getByRole("list", { name: "Комментарии заявки" });
  await expect(list.getByRole("listitem")).toHaveCount(2);
  await expect(list.locator("article time")).toHaveCount(1);
  await expect(list.locator("article span.shlz-comment-feed__time")).toHaveText(
    "Сегодня",
  );
  await expect(list.locator("article time")).toHaveAttribute(
    "datetime",
    "2026-08-30",
  );
  await expect(list.locator("[aria-hidden=true]")).toHaveCSS("width", "32px");
  await expect(list.locator("li").first()).toHaveCSS("column-gap", "16px");
  const files = list.locator(".shlz-comment-feed__file");
  await expect(files).toHaveCount(2);
  await expect(files.first()).toHaveCSS("width", "229px");
  await expect(files.first()).toHaveCSS("height", "54px");
  await expect(list.locator("li").last()).toHaveAttribute(
    "data-emphasis",
    "true",
  );
  await expect(ticket.getByRole("textbox")).toHaveValue("");
  await expect(button(page, "Сохранить")).toBeDisabled();
  for (const node of await list
    .locator(
      "time,span,button,.shlz-comment-feed__body,.shlz-comment-feed__attachment-summary",
    )
    .all())
    await contrast(node);
  expect(errors).toEqual([]);
});
test("ticket reply, edit, deletion, undo, suggestions and feedback belong to consumer", async ({
  page,
}) => {
  const ticket = root(page),
    editor = ticket.getByRole("textbox"),
    status = ticket.getByRole("status");
  await activate(page, "Ответить", "Enter");
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue("@Анна ");
  await expect(editor).toHaveAccessibleName("Мой комментарий");
  await expect(ticket.locator(".shlz-field__control")).toHaveCSS(
    "border-top-color",
    "rgb(37, 61, 152)",
  );
  await contrast(ticket.locator(".shlz-field__label"));
  await editor.fill("@");
  await expect(
    ticket.locator(".shlz-comment-feed__suggestions button"),
  ).toHaveCount(2);
  await activate(page, "Анна", "Space");
  await expect(editor).toHaveValue("@Анна ");
  await editor.fill("@");
  await activate(page, "Олег", "Enter");
  await expect(editor).toHaveValue("@Олег ");
  await contrast(editor);
  await activate(page, "Сохранить", "Space");
  await expect(ticket.locator("article")).toHaveCount(3);
  await expect(
    ticket.locator("article").last().locator("span.shlz-comment-feed__time"),
  ).toHaveText("Сейчас");
  await expect(status).toHaveText("Комментарий добавлен");
  await contrast(status);
  await activate(page, "Изменить", "Enter");
  await expect(editor).toHaveValue("Проверяю документы.");
  await editor.fill("Готово");
  await button(page, "Сохранить").click();
  await expect(ticket.locator("article").nth(1)).toContainText("Готово");
  await activate(page, "Удалить", "Space");
  await expect(status).toHaveText("Комментарий удалён");
  await expect(ticket.locator("article")).toHaveCount(2);
  await activate(page, "Восстановить", "Enter");
  await expect(ticket.locator("article").nth(1)).toContainText("Готово");
});
test("empty, loading and error are not comments", async ({ page }) => {
  for (const [state, label] of Object.entries({
    empty: "Нет комментариев",
    loading: "Загрузка",
    error: "Ошибка загрузки",
  })) {
    await page.evaluate((value) => (window.ticket.state = value), state);
    await expect(root(page).getByRole("status")).toHaveText(label);
    await expect(root(page).locator("li")).toHaveCount(0);
    await contrast(root(page).getByRole("status"));
  }
});
test("narrow doubled text and long localized comment stay bounded", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  const ticket = root(page),
    text = "Согласование".repeat(60);
  await ticket.getByRole("textbox").fill(text);
  await button(page, "Сохранить").click();
  await expect(ticket.locator("article").last()).toContainText(text);
  await expect(ticket.locator("li").first()).toHaveCSS("column-gap", "12px");
  expect(
    await ticket.evaluate((el) =>
      [el, ...el.querySelectorAll("li,article,button,form")].every(
        (node) =>
          node.scrollWidth <= node.clientWidth + 1 &&
          node.getBoundingClientRect().right <= 320,
      ),
    ),
  ).toBe(true);
});

test("malformed and impossible ticket dates keep the visible label without invalid time markup", async ({
  page,
}) => {
  const header = root(page).locator("article header").first();
  for (const value of [
    "invalid",
    "2025-02-29",
    "2026-11-31",
    "2026-08-30T00:00Z",
  ]) {
    await page.evaluate((date) => (window.ticket.requestDate = date), value);
    await expect(header.locator("span.shlz-comment-feed__time")).toHaveText(
      "Вчера",
    );
    await expect(header.locator("time")).toHaveCount(0);
  }
  await page.evaluate(() => (window.ticket.requestDate = "2024-02-29"));
  await expect(header.locator("time")).toHaveAttribute(
    "datetime",
    "2024-02-29",
  );
});
