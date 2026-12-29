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
    "../../docs/component-audits/vue-history-timeline.json",
    import.meta.url,
  ),
);
const root = (page) => page.locator("#dispatch-history");
async function contrast(node) {
  const { ratio, color, background } = await textContrastEvidence(node);
  expect(
    ratio,
    `${await node.innerText()}: ${color} on rgb(${background.join(", ")})`,
  ).toBeGreaterThanOrEqual(4.5);
}
test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  await page.evaluate(() => document.fonts.ready);
  expect(errors).toEqual([]);
});
const part = (name) => `.shlz-history-timeline__${name}`;
test("dispatch history preserves period and all seven event payloads in place", async ({
  page,
}) => {
  await expectClassifiedComponentOccurrences(page, manifest);
  const view = root(page),
    list = view.getByRole("list", { name: "История маршрута" }),
    entries = list.locator("[data-history-kind]");
  await expect(list.getByRole("listitem")).toHaveCount(8);
  expect(
    await view.evaluate((el) => {
      const nodes = el.querySelectorAll("*");
      return (
        nodes.length === window.serverHistory.length &&
        window.serverHistory.every((node, i) => node === nodes[i])
      );
    }),
  ).toBe(true);
  await expect(list.locator("#dispatch-today")).toHaveText("Сегодня");
  expect(
    await entries.evaluateAll((nodes) =>
      nodes.map((el) => el.dataset.historyKind),
    ),
  ).toEqual([
    "created",
    "status",
    "comment",
    "field",
    "tags",
    "people",
    "attachment",
  ]);
  for (const entry of await entries.all())
    await expect(entry).toHaveAccessibleDescription("Сегодня");
  await expect(entries.first().locator("header,blockquote,time")).toHaveCount(
    0,
  );
  await expect(entries.first().locator(part("description"))).toHaveText(
    "Маршрут создан",
  );
  await expect(entries.first().locator(part("time"))).toHaveText("Утром");
  await expect(entries.locator("time")).toHaveCount(6);
  await expect(entries.locator("time").first()).toHaveAttribute(
    "datetime",
    "2026-08-30T09:00+03:00",
  );
  await expect(entries.locator(part("values"))).toHaveText([
    "НовыйнаВ пути",
    "№ 1на№ 2",
  ]);
  await expect(entries.locator(part("old-value")).first()).toHaveCSS(
    "height",
    "30px",
  );
  await expect(entries.locator("blockquote")).toHaveText(
    "Разгрузка у северных ворот.",
  );
  await expect(entries.locator("blockquote")).toHaveCSS("width", "424px");
  await expect(entries.locator("blockquote")).toHaveCSS("height", "137px");
  await expect(entries.locator(part("tag"))).toHaveText(["Срочно", "Доставка"]);
  await expect(entries.locator(part("tag")).first()).toHaveCSS(
    "border-radius",
    "15px",
  );
  await expect(entries.locator(part("person"))).toHaveText("Анна");
  await expect(entries.locator(part("attachment"))).toHaveText("Маршрут.pdf");
  await expect(entries.locator(part("attachment"))).toHaveCSS("width", "239px");
  for (const el of await list
    .locator("span,time,button,blockquote,div:not(:has(*))")
    .all())
    await contrast(el);
  expect(
    (await new AxeBuilder({ page }).include("#dispatch-history").analyze())
      .violations,
  ).toEqual([]);
});
test("dispatch disclosure responds once to pointer and keyboard and retains focus", async ({
  page,
}) => {
  const view = root(page),
    action = view.locator('[data-history-kind="people"] button'),
    people = view.locator(part("person"));
  await expect(action).toHaveAttribute("aria-expanded", "false");
  await action.hover();
  await expect(action).toHaveCSS("background-color", "rgb(245, 245, 245)");
  await contrast(action);
  await page.mouse.down();
  await expect(action).toHaveCSS("box-shadow", /inset/);
  await contrast(action);
  await page.mouse.up();
  await expect(action).toHaveAttribute("aria-expanded", "true");
  await expect(people).toHaveText(["Анна", "Олег", "Ирина"]);
  await page.mouse.move(0, 0);
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(action).toBeFocused();
  await expect(action).toHaveCSS("outline-width", "2px");
  await contrast(action);
  await page.keyboard.press("Enter");
  await expect(people).toHaveCount(1);
  await expect(action).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Space");
  await expect(people).toHaveCount(3);
  await expect(action).toBeFocused();
});
for (const [state, label] of Object.entries({
  empty: "Нет событий",
  loading: "Загрузка истории…",
}))
  test(`history ${state} stays outside the list`, async ({ page }) => {
    await page.evaluate(
      (value) => (window.dispatchHistory.state = value),
      state,
    );
    const status = root(page).getByRole("status");
    await expect(status).toHaveText(label);
    await expect(root(page).locator("ol,li,button")).toHaveCount(0);
    await contrast(status);
    await page.evaluate(() => (window.dispatchHistory.state = "ready"));
    await expect(root(page).locator("article")).toHaveCount(7);
  });
test("320px history contains unbroken localized text at normal and doubled sizes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 820 });
  const view = root(page),
    text = "Местоположение".repeat(50);
  await page.evaluate(
    (value) => (window.dispatchHistory.details = value),
    text,
  );
  await expect(view.locator("blockquote")).toHaveText(text);
  await view.getByRole("button").click();
  for (const scale of [1, 2]) {
    if (scale === 2)
      await view.evaluate((el) => {
        const sizes = [...el.querySelectorAll("*")].map((node) => [
          node,
          parseFloat(window.getComputedStyle(node).fontSize),
        ]);
        for (const [node, size] of sizes) {
          node.style.fontSize = `${size * 2}px`;
          node.style.lineHeight = "1.4";
        }
      });
    for (const [selector, size] of [
      ["blockquote", 16],
      ["button", 16],
      ["time", 14],
      [part("tag"), 14],
      [part("period"), 15],
    ])
      await expect(view.locator(selector).first()).toHaveCSS(
        "font-size",
        `${size * scale}px`,
      );
    expect(
      await view.evaluate((el) =>
        [el, ...el.querySelectorAll("*")]
          .filter((node) => {
            const r = node.getBoundingClientRect();
            return (
              r.left < 0 ||
              r.right > 320 ||
              (node.clientWidth && node.scrollWidth > node.clientWidth + 1) ||
              node.scrollHeight > node.clientHeight + 1
            );
          })
          .map((node) => node.className),
      ),
    ).toEqual([]);
  }
  await view.getByRole("button").click();
  await expect(view.locator(part("person"))).toHaveCount(1);
});
