import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  expectClassifiedComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-message-thread.json",
    import.meta.url,
  ),
);
const root = (page) => page.locator("#dispatch-thread");
async function contrast(node) {
  expect((await textContrastEvidence(node)).ratio).toBeGreaterThanOrEqual(4.5);
}
test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  await page.evaluate(() => document.fonts.ready);
  expect(errors).toEqual([]);
});
test("dispatch hydrates in place with grouped, sparse and outgoing messages", async ({
  page,
}) => {
  await expectClassifiedComponentOccurrences(page, manifest);
  expect(
    await root(page).evaluate((el) => {
      const live = el.querySelectorAll("*");
      return (
        live.length > 0 &&
        live.length === window.serverThread.length &&
        window.serverThread.every((node, i) => node === live[i])
      );
    }),
  ).toBe(true);
  const thread = root(page).getByRole("list", { name: "Маршрут доставки" }),
    items = thread.getByRole("listitem");
  await expect(items).toHaveCount(3);
  await expect(thread.locator("article header")).toHaveText([
    "Диспетчер09:15",
    "ДиспетчерСейчас",
    "Водитель09:18",
  ]);
  await expect(thread.locator("time").first()).toHaveAttribute(
    "datetime",
    "2026-08-30T09:15:00+03:00",
  );
  await expect(
    items
      .nth(1)
      .locator(
        "time,[aria-hidden],.shlz-message-thread__attachments,.shlz-message-thread__meta",
      ),
  ).toHaveCount(0);
  await expect(
    thread.locator(".shlz-message-thread__attachments span"),
  ).toHaveText(["Маршрут.pdf", "График разгрузки.xlsx"]);
  await expect(thread.locator(".shlz-message-thread__meta")).toHaveText(
    "Доставлено",
  );
  await expect(thread.locator(".shlz-dispatch-initial")).toHaveCSS(
    "width",
    "40px",
  );
  await expect(items.first().locator("article")).toHaveCSS("width", "544px");
  const boxes = await items.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().toJSON()),
  );
  expect(boxes[1].top - boxes[0].bottom).toBe(8);
  expect(boxes[2].top - boxes[1].bottom).toBe(24);
  const outgoing = await items.last().locator("article").boundingBox();
  expect(outgoing.x).toBeGreaterThan(boxes[2].left);
  expect(outgoing.x + outgoing.width).toBeCloseTo(boxes[2].right);
  const bubbles = thread.locator(".shlz-message-thread__bubble");
  await expect(bubbles.first()).toHaveCSS(
    "background-color",
    "rgb(245, 245, 245)",
  );
  await expect(bubbles.last()).toHaveCSS(
    "background-color",
    "rgb(223, 226, 240)",
  );
  for (const el of await thread
    .locator(
      "header span,time,.shlz-dispatch-initial,.shlz-message-thread__body,.shlz-message-thread__attachments span,.shlz-message-thread__meta",
    )
    .all())
    await contrast(el);
  expect(
    (await new AxeBuilder({ page }).include("#dispatch-thread").analyze())
      .violations,
  ).toEqual([]);
});
test("dispatch confirmation preserves keyboard focus and readable pointer states", async ({
  page,
}) => {
  const action = root(page)
      .locator("article .shlz-message-thread__body")
      .getByRole("button", {
        name: "Подтвердить маршрут",
      }),
    reply = root(page).locator("article").last();
  expect(
    await action.evaluate((node) => window.serverThread.includes(node)),
  ).toBe(true);
  const activations = () => page.evaluate(() => window.thread.activations);
  expect(await activations()).toBe(0);
  await expect(action).toHaveAttribute("aria-pressed", "false");
  await contrast(action);
  await action.hover();
  await expect(action).toHaveCSS("background-color", "rgb(245, 245, 245)");
  await contrast(action);
  await page.mouse.down();
  await expect(action).toHaveCSS("box-shadow", /inset/);
  await contrast(action);
  await page.mouse.up();
  expect(await activations()).toBe(1);
  await expect(action).toHaveAttribute("aria-pressed", "true");
  await expect(reply).toContainText("Маршрут подтверждён.");
  await contrast(reply.locator(".shlz-message-thread__body"));
  await page.mouse.move(0, 0);
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(action).toBeFocused();
  await expect(action).toHaveCSS("outline-width", "2px");
  await contrast(action);
  await page.keyboard.press("Enter");
  expect(await activations()).toBe(2);
  await expect(action).toHaveAttribute("aria-pressed", "false");
  await expect(reply).toContainText("Проверяю маршрут.");
  await page.keyboard.press("Space");
  expect(await activations()).toBe(3);
  await expect(action).toHaveAttribute("aria-pressed", "true");
  await expect(action).toBeFocused();
});
for (const [state, label] of Object.entries({
  empty: "Нет сообщений",
  loading: "Загрузка сообщений…",
}))
  test(`dispatch ${state} stays outside the list`, async ({ page }) => {
    await page.evaluate((value) => (window.thread.state = value), state);
    const status = root(page).getByRole("status");
    await expect(status).toHaveText(label);
    await expect(root(page).locator("ol,li,button")).toHaveCount(0);
    await contrast(status);
    await page.evaluate(() => (window.thread.state = "ready"));
    await expect(root(page).locator("article")).toHaveCount(3);
  });
test("320px dispatch wraps localized content and files with actual doubled text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 820 });
  const view = root(page),
    text = "Местоположение".repeat(50);
  await page.evaluate((value) => (window.thread.details = value), text);
  await expect(view.locator("p")).toHaveText(text);
  for (const scale of [1, 2]) {
    await page.evaluate(
      (value) => (document.documentElement.style.fontSize = `${100 * value}%`),
      scale,
    );
    await expect(view.locator("p")).toHaveCSS("font-size", `${16 * scale}px`);
    await expect(view.locator("time").first()).toHaveCSS(
      "font-size",
      `${12 * scale}px`,
    );
    expect(
      await view.evaluate((el) =>
        [
          el,
          ...el.querySelectorAll(
            "ol,li,article,header,button,p,.shlz-message-thread__attachments,.shlz-message-thread__bubble",
          ),
        ].every(
          (node) =>
            node.scrollWidth <= node.clientWidth + 1 &&
            node.getBoundingClientRect().right <= 320 &&
            node.getBoundingClientRect().left >= 0,
        ),
      ),
    ).toBe(true);
  }
  await view.getByRole("button").click();
  await expect(view.locator("article").last()).toContainText(
    "Маршрут подтверждён.",
  );
});
