import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  expectClassifiedComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";
import { expectSnackbarFocus } from "../playwright/snackbar-focus.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-snackbar.json",
    import.meta.url,
  ),
);
const send = (page) =>
  page.locator('[data-component-audit-id="vue-snackbar-send"]');
const history = (page) => page.locator("#send-feedback [data-feedback-events]");
async function readable(locator) {
  expect((await textContrastEvidence(locator)).ratio).toBeGreaterThanOrEqual(
    4.5,
  );
}
test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
  await expectClassifiedComponentOccurrences(page, manifest);
  expect(
    await page.evaluate(
      () => window.serverSnackbars.filter((node) => node.isConnected).length,
    ),
  ).toBe(2);
});
test("all six controlled frames paint their exact white source contours", async ({
  page,
}) => {
  const root = send(page);
  const frame = root.locator("[data-snackbar-number]");
  for (let number = 5; number >= 0; number--) {
    const source = await readFile(
      new globalThis.URL(
        `../../apps/showcase/generated/source-references/snackbar-${6 - number}.svg`,
        import.meta.url,
      ),
      "utf8",
    );
    const [, contour] = source.match(
      /<path fill-rule="evenodd" clip-rule="evenodd" d="([^"]+)" fill="white"\/>/,
    );
    await page.evaluate((value) => window.setSnackbarFrame(value), number);
    await expect(frame).toHaveAttribute("data-snackbar-number", String(number));
    await expect(frame).toHaveText(String(number));
    await expect(frame).toHaveAttribute("aria-hidden", "true");
    await expect(frame.locator("svg")).toHaveCSS("width", "64px");
    await expect(frame.locator("svg")).toHaveCSS("height", "58px");
    const path = frame.locator("path");
    await expect(path).toBeVisible();
    await expect(path).toHaveAttribute("d", contour);
    await expect(path).toHaveCSS("fill", "rgb(255, 255, 255)");
    await expect(path).toHaveCSS("fill-rule", "evenodd");
    await readable(frame);
  }
  await expect(history(page)).toHaveAttribute("data-feedback-events", "");
});
for (const width of [1440, 320])
  test(`keyboard feedback at ${width}px retains zero until close`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const root = send(page);
    await expect(root).toHaveCSS("background-color", "rgb(11, 22, 35)");
    await expect(root).toHaveCSS("border-radius", "29px");
    if (width === 1440) {
      await expect(root).toHaveCSS("width", "384px");
      await expect(root).toHaveCSS("height", "58px");
    }
    const frame = root.locator("[data-snackbar-number]");
    await expect(frame).toHaveText("5");
    await expect(frame).toHaveAttribute("aria-hidden", "true");
    await expect(frame).toHaveCSS("width", "40px");
    expect(await frame.locator("path").evaluate((n) => n.getBBox().width)).toBe(
      40,
    );
    await readable(frame);
    await readable(root.getByRole("status"));
    await expectSnackbarFocus(page, root);
    await readable(root.getByRole("button", { name: "Отменить" }));
    await page.keyboard.press("Enter");
    await expect(history(page)).toHaveAttribute(
      "data-feedback-events",
      "action:click",
    );
    await expect(frame).toHaveText("0");
    await expect(root.getByRole("status")).toHaveText("Черновик сохранён");
    await page.keyboard.press("Tab");
    const close = root.getByRole("button", { name: "Закрыть уведомление" });
    await expect(close).toBeFocused();
    await expect(close).toHaveCSS("outline-width", "2px");
    await page.keyboard.press("Space");
    await expect(history(page)).toHaveAttribute(
      "data-feedback-events",
      "action:click,close:click,open:false",
    );
    await expect(root).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "Отправка отменена" }),
    ).toBeFocused();
  });
test("pointer hover and active paint precede single activation", async ({
  page,
}) => {
  const root = send(page);
  const action = root.getByRole("button", { name: "Отменить" });
  await action.hover();
  for (const state of [":hover", ":active"]) {
    if (state === ":active") await page.mouse.down();
    expect(await action.evaluate((n, s) => n.matches(s), state)).toBe(true);
    await expect(action).toHaveCSS("background-color", "rgb(238, 240, 244)");
    await readable(action);
  }
  await page.mouse.up();
  await root.getByRole("button", { name: "Закрыть уведомление" }).click();
  await expect(history(page)).toHaveAttribute(
    "data-feedback-events",
    "action:click,close:click,open:false",
  );
});
test("disabled long content fits at 320px with scaled text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const root = page.locator('[data-component-audit-id="vue-snackbar-stress"]');
  const disabled = root.getByRole("button");
  await expect(disabled).toBeDisabled();
  for (const size of [14, 28]) {
    await root.evaluate((n, v) => {
      n.style.fontSize = `${v}px`;
      n.style.lineHeight = "1.4";
    }, size);
    await readable(root.getByRole("status"));
    const paint = await textContrastEvidence(disabled);
    test.info().annotations.push({
      type: "disabled-contrast",
      description: `${size}px: ${paint.ratio.toFixed(2)}:1 (informational)`,
    });
    expect(
      await root.evaluate((n) =>
        [n, ...n.querySelectorAll("p,button")].every(
          (e) =>
            e.scrollWidth <= e.clientWidth + 1 &&
            e.getBoundingClientRect().right <= window.innerWidth,
        ),
      ),
    ).toBe(true);
  }
});
