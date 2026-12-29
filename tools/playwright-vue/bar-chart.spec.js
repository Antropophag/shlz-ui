import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  textContrastEvidence,
  contrastRatio,
} from "../playwright/text-contrast.js";
import {
  expectClassifiedComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-bar-chart.json",
    import.meta.url,
  ),
);
async function readable(locator) {
  expect((await textContrastEvidence(locator)).ratio).toBeGreaterThanOrEqual(
    4.5,
  );
}
async function hold(page, button) {
  await button.hover();
  await readable(button);
  await page.mouse.down();
  await expect(button).toHaveCSS("cursor", "pointer");
  await readable(button);
  await page.mouse.up();
}
async function open(page) {
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  return page.locator("#workload");
}
test("workload keeps server nodes and exposes values before enhancement", async ({
  page,
}) => {
  const errors = collectHydrationErrors(page);
  await page.route(
    (url) => url.pathname === "/apps/vue-consumer/client.js",
    async (route) => {
      await page.waitForFunction(() => document.readyState !== "loading");
      await expect(page.locator("#workload ul")).toBeVisible();
      await expect(page.locator("#workload li").nth(1)).toContainText(
        "Вторник · Поступило: 0 · Закрыто: 5",
      );
      await page.evaluate(() => {
        window.reportNodes = [...document.querySelectorAll("#workload *")];
      });
      await route.continue();
    },
  );
  const root = await open(page);
  expect(
    await page.evaluate(() =>
      window.reportNodes.every((node) => node.isConnected),
    ),
  ).toBe(true);
  await expect(root.locator("ul")).toBeHidden();
  await expectClassifiedComponentOccurrences(page, manifest);
  await expect(root.locator("[data-datum-id]")).toHaveCount(6);
  await expect(root.locator("output")).toHaveText("Операций: 30");
  expect(errors).toEqual([]);
  expect(
    (await new AxeBuilder({ page }).include("#workload").analyze()).violations,
  ).toEqual([]);
});
test("zero inspection, grouped paint, keyboard movement, dismissal and table", async ({
  page,
}) => {
  const root = await open(page);
  const bars = root.locator("[data-datum-id]"),
    zero = root.locator(".shlz-bar-chart__bar--zero"),
    tip = root.getByRole("tooltip");
  await expect(bars.first()).toHaveCSS("fill", "rgb(37, 61, 152)");
  await expect(bars.nth(1)).toHaveCSS("fill", "rgb(129, 49, 167)");
  const axis = await root
    .locator(".shlz-bar-chart__axis-label")
    .first()
    .evaluate((el) => window.getComputedStyle(el).fill);
  expect(contrastRatio(axis, "rgb(255,255,255)")).toBeGreaterThanOrEqual(4.5);
  await zero.hover();
  await expect(tip).toContainText("Поступило: 0");
  await expect(tip).toContainText("Закрыто: 5");
  await readable(tip);
  await readable(tip.locator(".shlz-bar-chart__tooltip-period"));
  await expect(bars.first()).toHaveCSS("opacity", "0.15");
  await bars.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(zero).toBeFocused();
  await expect(zero).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("ArrowDown");
  await expect(bars.nth(3)).toBeFocused();
  await page.keyboard.press("End");
  await expect(bars.last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
  await page.keyboard.press("Tab");
  const summary = root.locator("summary");
  await expect(summary).toBeFocused();
  await expect(summary).not.toHaveCSS("outline-style", "none");
  await summary.press("Enter");
  await expect(
    root.getByRole("table", { name: "Текущая неделя" }),
  ).toBeVisible();
  await expect(root.locator("td")).toHaveText(["12", "4", "0", "5", "6", "3"]);
  await readable(root.locator("td").first());
  await hold(page, summary);
  await expect(root.locator("table")).toBeHidden();
});
test("legend updates totals once, period replacement retains hidden series, remount destroys old host", async ({
  page,
}) => {
  const root = await open(page);
  const opened = root.locator("[data-series-id=opened]"),
    closed = root.locator("[data-series-id=closed]"),
    host = root.locator("[data-shlz-bar-chart]");
  const original = await host.elementHandle();
  await host.evaluate((el) => {
    window.changes = [];
    el.addEventListener("shlz:bar-chart-visibility-change", (e) =>
      window.changes.push(e.detail.visibleSeriesIds),
    );
  });
  await root.getByText("Все серии").focus();
  await page.keyboard.press("Tab");
  await expect(opened).toBeFocused();
  await expect(opened).toHaveCSS("outline-width", "2px");
  await readable(opened);
  await hold(page, opened);
  await expect(opened).toHaveAttribute("aria-pressed", "false");
  await expect(opened).toHaveCSS("text-decoration-line", "line-through");
  await readable(opened);
  await expect(closed).toBeDisabled();
  await expect(root.locator("output")).toHaveText("Операций: 12");
  await root.locator("summary").press("Space");
  await expect(root.locator("td")).toHaveCount(3);
  await root.getByRole("button", { name: "Прошлая неделя" }).press("Enter");
  await expect(
    root.getByRole("region", { name: "Прошлая неделя" }),
  ).toBeVisible();
  await expect(root.locator("td")).toHaveText(["6", "8", "7"]);
  await expect(root.locator("output")).toHaveText("Операций: 21");
  expect(await original.evaluate((el) => el.isConnected)).toBe(true);
  expect(await page.evaluate(() => window.changes)).toEqual([["closed"]]);
  await opened.press("Space");
  await expect(root.locator("output")).toHaveText("Операций: 51");
  await opened.press("Enter");
  await root.getByText("Все серии").click();
  await expect(opened).toHaveAttribute("aria-pressed", "true");
  await expect(root.locator("table")).toBeHidden();
  expect(
    await original.evaluate(
      (el) =>
        !el.isConnected &&
        !el.childNodes.length &&
        !el.dataset.shlzBarChartReady,
    ),
  ).toBe(true);
});
test("narrow report doubles real type and scrolls the plot locally", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const root = await open(page);
  await root.locator("summary").click();
  const button = root.locator("[data-series-id=opened]");
  await expect(button).toHaveCSS("font-size", "16px");
  await root.evaluate((el) => {
    const nodes = [el, ...el.querySelectorAll("button,summary,th,td,output")];
    const sizes = nodes.map((node) =>
      parseFloat(window.getComputedStyle(node).fontSize),
    );
    nodes.forEach((node, i) => (node.style.fontSize = `${sizes[i] * 2}px`));
  });
  await expect(button).toHaveCSS("font-size", "32px");
  await expect(root.locator("td").first()).toHaveCSS("font-size", "32px");
  expect(await root.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  await root.locator("[data-datum-id]").first().press("End");
  await expect
    .poll(() => root.getByRole("region").evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(0);
  await expect(root.getByRole("tooltip")).toContainText("Среда");
});

test("native report actions retain contrast through focus, hover and pointer down", async ({
  page,
}) => {
  const root = await open(page);
  const period = root.getByRole("button", { name: "Прошлая неделя" }),
    reset = root.getByRole("button", { name: "Все серии" });
  for (const action of [period, reset]) {
    await action.focus();
    await expect(action).not.toHaveCSS("outline-style", "none");
    await readable(action);
    await action.hover();
    await readable(action);
    await page.mouse.down();
    await readable(action);
    await page.mouse.up();
  }
  await expect(root.locator("output")).toHaveText("Операций: 51");
  await root.getByRole("button", { name: "Текущая неделя" }).press("Space");
  await expect(root.locator("output")).toHaveText("Операций: 30");
  for (const key of ["Enter", "Space"]) {
    await root.locator("[data-series-id=closed]").press(key);
    await expect(root.locator("output")).toHaveText("Операций: 18");
    await reset.press(key);
    await expect(root.locator("output")).toHaveText("Операций: 30");
  }
});
