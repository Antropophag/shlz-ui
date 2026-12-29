import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
import { renderToString } from "vue/server-renderer";
import { createToolbar } from "../fixtures/rich-text-toolbar-vue-probe.js";
import { collectHydrationErrors } from "./hydration.js";
import {
  textContrastEvidence,
  contrastRatio,
} from "../playwright/text-contrast.js";
import {
  expectClassifiedComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";

async function classify(page, kind) {
  const manifest = await readComponentAuditManifest(
    new globalThis.URL(
      "../../docs/component-audits/vue-rich-text-toolbar.json",
      import.meta.url,
    ),
  );
  await expectClassifiedComponentOccurrences(page, {
    ...manifest,
    occurrences: manifest.occurrences.filter((item) => item.kind === kind),
  });
}
async function readable(button) {
  const icon = button.locator("svg");
  await expect(icon).toHaveCSS("width", "20px");
  await expect(icon).toHaveAttribute("aria-hidden", "true");
  await expect
    .poll(() => icon.evaluate((el) => el.getBBox().width))
    .toBeGreaterThan(0);
  expect((await textContrastEvidence(icon)).ratio).toBeGreaterThanOrEqual(3);
}
async function unavailable(button) {
  await expect(button).toBeDisabled();
  await expect(button).toHaveCSS("opacity", "0.5");
  await expect(button).toHaveCSS("color", "rgb(147, 156, 165)");
  const { color, background } = await textContrastEvidence(button);
  const ratio = contrastRatio(
    [...color.match(/\d+/g).map(Number), 0.5],
    background,
  );
  expect(Number.isFinite(ratio)).toBe(true);
  await test.info().attach("disabled icon contrast (exempt)", {
    body: JSON.stringify({ color, background, opacity: 0.5, ratio }),
    contentType: "application/json",
  });
  await button.dispatchEvent("click");
}

test("locked request hydrates in place, unlocks and emits without local toggle", async ({
  page,
}) => {
  const errors = collectHydrationErrors(page);
  for (const pressed of [true, false, "false", 1, undefined]) {
    const { app, command } = createToolbar();
    if (pressed === undefined) delete command.pressed;
    else command.pressed = pressed;
    const markup = await renderToString(app);
    if (typeof pressed === "boolean")
      expect(markup).toContain(`aria-pressed="${pressed}"`);
    else expect(markup).not.toContain("aria-pressed");
  }
  const html = await renderToString(createToolbar().app);
  await page.route("/format", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><script type="module" src="/@vite/env"></script><link rel="stylesheet" href="/packages/styles/dist/shlz.css"><main class="shlz-scope">${html}</main>`,
    }),
  );
  await page.goto("/format");
  expect(
    await page.evaluate(async () => {
      const before = [...document.querySelectorAll("main *")];
      const { createToolbar } =
        await import("/tools/fixtures/rich-text-toolbar-vue-probe.js");
      window.probe = createToolbar();
      window.probe.app.mount("main");
      const after = document.querySelectorAll("main *");
      return (
        before.length === after.length &&
        before.every((el, i) => el === after[i])
      );
    }),
  ).toBe(true);
  await classify(page, "executable-fixture");
  const toolbar = page.getByRole("toolbar"),
    bold = toolbar.getByRole("button", { name: "Bold" });
  await expect(toolbar).toHaveAttribute("aria-disabled", "true");
  await unavailable(bold);
  expect(await page.evaluate(() => window.probe.events)).toEqual([]);
  await page.evaluate(() => {
    window.probe.locked.value = false;
  });
  await expect(toolbar).not.toHaveAttribute("aria-disabled");
  await readable(bold);
  await bold.click();
  await expect(bold).toHaveAttribute("aria-pressed", "true");
  expect(await page.evaluate(() => window.probe.events)).toEqual(["emphasis"]);
  for (const value of ["true", false, 0, true, undefined]) {
    await page.evaluate((pressed) => {
      const { command } = window.probe;
      if (pressed === undefined) delete command.pressed;
      else command.pressed = pressed;
    }, value);
    if (typeof value === "boolean")
      await expect(bold).toHaveAttribute("aria-pressed", String(value));
    else await expect(bold).not.toHaveAttribute("aria-pressed");
  }
  expect(await page.evaluate(() => window.probe.events)).toEqual(["emphasis"]);
  const previous = await bold.elementHandle();
  await page.evaluate(() => {
    window.probe.mounted.value = false;
  });
  await expect(toolbar).toHaveCount(0);
  await previous.evaluate((el) => el.click());
  expect(await page.evaluate(() => window.probe.events)).toEqual(["emphasis"]);
  await page.evaluate(() => {
    window.probe.mounted.value = true;
  });
  await expect(toolbar).toHaveCount(1);
  await bold.press("Enter");
  expect(await page.evaluate(() => window.probe.events)).toEqual([
    "emphasis",
    "emphasis",
  ]);
  expect(errors).toEqual([]);
});

test("dispatch formatting: named groups, native focus, paints, preview and wrap", async ({
  page,
}) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  await classify(page, "live-consumer");
  expect(
    await page.evaluate(() => {
      const nodes = document.querySelectorAll("#dispatch-note *");
      return (
        nodes.length === window.serverNote.length &&
        window.serverNote.every((node, i) => node === nodes[i])
      );
    }),
  ).toBe(true);
  const note = page.locator("#dispatch-note"),
    bar = note.getByRole("toolbar", { name: "Оформление уведомления" }),
    style = bar.getByRole("group", { name: "Стиль текста" }),
    bold = style.getByRole("button", { name: "Выделить важное" }),
    italic = style.getByRole("button", { name: "Курсив" }),
    clear = bar
      .getByRole("group", { name: "Очистка" })
      .getByRole("button", { name: "Сбросить выделение" });
  await bar.scrollIntoViewIfNeeded();
  expect(
    (await textContrastEvidence(note.locator("p"))).ratio,
  ).toBeGreaterThanOrEqual(4.5);
  await expect(bold).toHaveAttribute("aria-pressed", "false");
  await expect(clear).not.toHaveAttribute("aria-pressed");
  await unavailable(italic);
  await expect(note.locator("strong")).toHaveCount(0);
  for (const button of [bold, clear]) {
    await expect(button).toHaveCSS("color", "rgb(11, 22, 35)");
    await expect(button).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await readable(button);
  }
  expect(
    (await new AxeBuilder({ page }).include("#dispatch-note").analyze())
      .violations,
  ).toEqual([]);
  await clear.focus();
  await page.keyboard.press("Shift+Tab");
  for (const button of [bold, clear]) {
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS("outline", "rgb(37, 61, 152) solid 1px");
    await readable(button);
    await button.press(button === bold ? "Enter" : "Space");
    await expect(button).toBeFocused();
    await expect(note.locator("strong")).toHaveCount(button === bold ? 1 : 0);
    if (button === bold) {
      await expect(bold).toHaveAttribute("aria-pressed", "true");
      await expect(bold).toHaveCSS("background-color", "rgb(223, 226, 240)");
      await readable(bold);
      await page.keyboard.press("Tab");
    }
  }
  for (const button of [bold, clear]) {
    await button.hover();
    await expect(button).toHaveCSS("color", "rgb(37, 61, 152)");
    await readable(button);
    await expect(button).toHaveCSS("background-color", "rgb(238, 240, 244)");
    await page.mouse.down();
    await expect(button).toHaveCSS("background-color", "rgb(223, 226, 240)");
    await readable(button);
    await page.mouse.up();
    await expect(note.locator("strong")).toHaveCount(button === bold ? 1 : 0);
  }
  await page.setViewportSize({ width: 320, height: 780 });
  expect(
    await note.evaluate((root) => {
      root.style.width = "110px";
      const elements = [...root.querySelectorAll("p,button")];
      const sizes = elements.map((el) =>
        parseFloat(window.getComputedStyle(el).fontSize),
      );
      elements.forEach((el, i) => {
        el.style.fontSize = `${sizes[i] * 2}px`;
      });
      return (
        elements.every(
          (el, i) =>
            parseFloat(window.getComputedStyle(el).fontSize) === sizes[i] * 2,
        ) &&
        [root, ...root.querySelectorAll("*")].every(
          (el) => !el.clientWidth || el.scrollWidth <= el.clientWidth + 1,
        )
      );
    }),
  ).toBe(true);
  expect((await clear.boundingBox()).y).toBeGreaterThan(
    (await bold.boundingBox()).y,
  );
  await bold.click();
  await expect(note.locator("strong")).toBeVisible();
  expect(
    (await textContrastEvidence(note.locator("strong"))).ratio,
  ).toBeGreaterThanOrEqual(4.5);
  expect(errors).toEqual([]);
});
