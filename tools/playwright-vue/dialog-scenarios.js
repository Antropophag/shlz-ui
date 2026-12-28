import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";
import { createDialogTestContext } from "./dialog-contract.js";

export async function registerDialogScenarios({
  kind,
  idPrefix,
  serverKey,
  query,
  reviewSelector,
  geometry,
  narrow,
}) {
  const manifest = await readComponentAuditManifest(
    new globalThis.URL(
      `../../docs/component-audits/vue-${kind}.json`,
      import.meta.url,
    ),
  );
  const { api, review, launcher, state } = createDialogTestContext({
    experience: `${kind}Experience`,
    reviewSelector,
    launcherSelector: `#${idPrefix}review-order`,
  });
  const check = (page, active, expected) =>
    state(page, { [kind]: active, ...expected });
  const terms = (page) => page.locator(`#${idPrefix}review-terms`);
  const closeSelector = `.shlz-${kind}__close`;
  test.beforeEach(async ({ page }) => {
    const errors = collectHydrationErrors(page);
    await page.goto("/");
    await page.waitForFunction(() => window.consumerHydrated);
    expect(errors).toEqual([]);
  });
  test(`hydrates closed markup with stable names and only mounts initial true as ${kind}`, async ({
    page,
  }) => {
    await expectClassifiedComponentOccurrences(page, manifest);
    // Each native dialog must belong to exactly one audited family.
    await expect(
      page.locator(
        'dialog:not([data-shlz-modal][data-component-audit-id^="vue-modal-"], [data-shlz-drawer][data-component-audit-id^="vue-drawer-"]), dialog[data-shlz-modal][data-shlz-drawer]',
      ),
    ).toHaveCount(0);
    const errors = collectHydrationErrors(page);
    for (const initial of [false, true]) {
      if (initial) {
        await page.goto(`/?${query}`);
        await page.waitForFunction(() => window.consumerHydrated);
      }
      expect(
        await page.evaluate(
          (key) =>
            window[key].map(({ node, id, open }) => ({
              id,
              open,
              retained:
                node.isConnected &&
                node.id === id &&
                node.getAttribute("aria-labelledby") === `${id}-title`,
            })),
          serverKey,
        ),
      ).toEqual([
        {
          id: expect.stringMatching(new RegExp(`^shlz-${kind}-`)),
          open: false,
          retained: true,
        },
        { id: `${idPrefix}terms-dialog`, open: false, retained: true },
        {
          id: expect.stringMatching(new RegExp(`^shlz-${kind}-`)),
          open: false,
          retained: true,
        },
      ]);
      await check(page, initial, { open: initial, events: [] });
      expect(await review(page).getAttribute("aria-modal")).toBeNull();
    }
    await expect(review(page)).toHaveAccessibleName("Проверка заказа");
    expect(errors).toEqual([]);
  });
  test("the application accepts a native dialog form once and restores eligible focus", async ({
    page,
  }) => {
    await launcher(page).click();
    await check(page, true, { events: [] });
    const later = review(page).getByText("Позже");
    await expect(later).toBeFocused();
    await terms(page).focus();
    await expect(later).toBeFocused();
    await review(page).getByText("Отправить").click();
    await check(page, false, {
      open: false,
      events: [false, "close:send"],
      result: "send",
    });
    await expect(page.locator(`#${idPrefix}order-result`)).toHaveText(
      "Отправлен",
    );
    await expect(launcher(page)).toBeFocused();
    await launcher(page).press("Enter");
    await check(page, true, { result: "" });
    await api(page, "configure", { disabled: true });
    await later.click();
    await check(page, false, {
      events: [false, "close:send", false, "close:later"],
    });
    await expect(launcher(page)).not.toBeFocused();
    await expect(launcher(page)).toBeDisabled();
  });
  test("Escape is synchronously preventable and a completed cancellation requests false once", async ({
    page,
  }) => {
    await api(page, "configure", { prevent: true });
    await launcher(page).press("Space");
    await page.keyboard.press("Escape");
    await check(page, true, { events: ["cancel"] });
    await api(page, "configure", { prevent: false });
    await page.keyboard.press("Escape");
    await check(page, false, { events: ["cancel", "cancel", false, "close:"] });
    await expect(launcher(page)).toBeFocused();
    await expect(launcher(page)).toHaveCSS("outline-style", "solid");
  });
  test("refusal and a queued model close preserve the latest model without stale edits", async ({
    page,
  }) => {
    await api(page, "configure", { accept: false });
    await launcher(page).click();
    await review(page).getByText("Позже").click();
    await check(page, true, {
      open: true,
      events: [false, "close:later"],
      result: "",
    });
    await api(page, "reopen");
    await check(page, true, { events: [false, "close:later", "close:"] });
    await api(page, "setOpen", false);
    await check(page, false, {
      events: [false, "close:later", "close:", "close:"],
    });
    await expect(launcher(page)).toBeFocused();
  });
  test("updates content, naming and opt-in complete backdrop gestures without remount", async ({
    page,
  }) => {
    await launcher(page).click();
    await page.mouse.click(10, 10);
    await check(page, true, { events: [] });
    await api(page, "configure", {
      title: "Заказ",
      note: "Дополнение",
      closeLabel: "",
      backdropClose: true,
    });
    const dialog = review(page);
    await expect(dialog).toHaveAccessibleName("Заказ");
    await expect(dialog).toHaveAttribute("data-note", "Дополнение");
    await expect(dialog.locator("form")).toHaveText("Дополнение");
    await expect(dialog.locator(closeSelector)).toHaveCount(0);
    expect(
      await page.evaluate((key) => window[key][0].node.isConnected, serverKey),
    ).toBe(true);
    await dialog.locator("form").hover();
    await page.mouse.down();
    await page.mouse.move(10, 10);
    await page.mouse.up();
    await check(page, true, { events: [] });
    await page.mouse.click(10, 10);
    await check(page, false, { events: [false, "close:"] });
  });
  test("unmount removes the top layer and listeners before isolated remount", async ({
    page,
  }) => {
    await launcher(page).click();
    await api(page, "mount", false);
    await expect(review(page)).toHaveCount(0);
    await expect(launcher(page)).toBeFocused();
    expect(
      await page.evaluate((key) => {
        const old = window[key][0].node;
        old.dispatchEvent(new window.Event("cancel"));
        old.dispatchEvent(new window.Event("close"));
        return old.open;
      }, serverKey),
    ).toBe(false);
    await api(page, "mount", true);
    await check(page, true, { events: [] });
    await review(page).locator(closeSelector).click();
    await check(page, false, { events: [false, "close:"] });
  });
  test("real Enter, Tab and close preserve source geometry, contrast and focus paint", async ({
    page,
  }) => {
    await launcher(page).press("Enter");
    const dialog = review(page);
    const surface = dialog.locator(`.shlz-${kind}__surface`);
    const close = dialog.getByRole("button", { name: "Закрыть окно" });
    await geometry(dialog, surface);
    await expect(surface).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(dialog.locator("header")).toHaveCSS(
      "padding-inline-start",
      "24px",
    );
    await expect(close).toHaveCSS("width", "32px");
    await expect(close).toHaveCSS("height", "32px");
    for (const text of [
      dialog.locator("h2"),
      dialog.locator("form"),
      close,
      dialog.getByText("Позже"),
      dialog.getByText("Отправить"),
    ])
      expect((await textContrastEvidence(text)).ratio).toBeGreaterThanOrEqual(
        4.5,
      );
    await page.keyboard.press("Shift+Tab");
    await expect(close).toBeFocused();
    await expect(close).toHaveCSS("outline-style", "solid");
    await expect(close).toHaveCSS("outline-width", "2px");
    await page.keyboard.press("Shift+Tab");
    await expect(launcher(page)).not.toBeFocused();
    await close.press("Space");
    await check(page, false, { events: [false, "close:"] });
    await expect(launcher(page)).toBeFocused();
  });
  async function verifyLongContent(page, verifyLayout) {
    await terms(page).press("Enter");
    const selector = `#${idPrefix}terms-dialog`;
    const dialog = page.locator(`${selector}:modal`);
    const body = dialog.locator(`.shlz-${kind}__body`);
    const header = await dialog.locator("header").boundingBox();
    const footer = await dialog.locator("footer").boundingBox();
    await verifyLayout(dialog, header, footer);
    expect(
      await body.evaluate((node) => {
        node.scrollTop = node.scrollHeight;
        return node.scrollTop > 0 && node.scrollWidth === node.clientWidth;
      }),
    ).toBe(true);
    expect(await dialog.locator("header").boundingBox()).toEqual(header);
    expect(await dialog.locator("footer").boundingBox()).toEqual(footer);
    const done = dialog.getByRole("button", { name: "Прочитано" });
    await page.keyboard.press("Tab");
    await expect(done).toBeFocused();
    await expect(done).toBeInViewport({ ratio: 1 });
    await expect(done).toHaveCSS("outline-style", "solid");
    await expect(done).toHaveCSS("outline-width", "1px");
    for (const text of [body, done]) {
      expect((await textContrastEvidence(text)).ratio).toBeGreaterThanOrEqual(
        4.5,
      );
    }
    await done.press("Space");
    await expect(page.locator(selector)).toBeHidden();
    await expect(terms(page)).toBeFocused();
  }
  if (kind === "drawer") {
    test("desktop Drawer scrolls long content between fixed regions", async ({
      page,
    }) => {
      await verifyLongContent(page, (dialog) =>
        geometry(dialog, dialog.locator(".shlz-drawer__surface")),
      );
    });
  }
  return async function verifyNarrowLayout({ page }) {
    await page.setViewportSize({ width: 320, height: 480 });
    await verifyLongContent(page, narrow);
  };
}
