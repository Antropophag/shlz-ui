import {
  contrastThreshold,
  textContrastEvidence,
} from "../playwright/text-contrast.js";
import { selectLastWeekday } from "../playwright/date-picker-last-column.js";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { renderToString } from "vue/server-renderer";
import { createPicker } from "../fixtures/date-picker-vue-probe.js";
import { createProbe } from "../fixtures/calendar-grid-vue-probe.js";
import {
  inspectComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";
import { collectHydrationErrors } from "./hydration.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/date-picker-calendar.json",
    import.meta.url,
  ),
);

test("isolated SSR requests have identical inert hosts", async () => {
  const probes = [createPicker("single"), createPicker("range")];
  const [single, range] = await Promise.all(
    probes.map(({ app }) => renderToString(app)),
  );
  expect(single).toBe(range);
  expect(single).toContain('id="picker"');
  expect(probes.map(({ requests }) => requests)).toEqual([[], []]);
});

async function mount(page, mode) {
  const errors = collectHydrationErrors(page);
  const markup = await renderToString(createPicker(mode).app);
  const table = await renderToString(createProbe([]).app);
  await page.route("/picker-probe", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><script type="module" src="/@vite/env"></script><form><main>${markup}</main></form><aside>${table}</aside>`,
    }),
  );
  await page.goto("/picker-probe");
  await expect(page.locator("#picker")).toBeEmpty();
  expect(
    await page.evaluate(async (mode) => {
      const root = document.querySelector("#picker");
      const { createPicker } =
        await import("/tools/fixtures/date-picker-vue-probe.js");
      const { createProbe } =
        await import("/tools/fixtures/calendar-grid-vue-probe.js");
      window.pickerProbe = createPicker(mode);
      window.gridProbe = createProbe([]);
      window.pickerProbe.app.mount("main");
      window.gridProbe.app.mount("aside");
      return root === document.querySelector("#picker");
    }, mode),
  ).toBe(true);
  expect(await inspectComponentOccurrences(page, manifest)).toEqual({
    occurrences: ["date-picker-calendar-vue-probe"],
    unclassifiedLegacy: [],
    diagnosticLegacy: 0,
  });
  expect(errors).toEqual([]);
}
const requests = (page) => page.evaluate(() => window.pickerProbe.requests);
async function choose(page, date) {
  await page.locator("[data-shlz-popover-trigger]").click();
  await page.locator(`[data-date="${date}"]`).click();
}

test("single: adjacent Grid, refusal, external write and teardown", async ({
  page,
}) => {
  await mount(page, "single");
  const field = page.getByRole("textbox");
  await expect(field).toHaveValue("12.08.2026");
  await page.getByRole("button", { name: "Design" }).click();
  expect(await requests(page)).toEqual([]);
  await choose(page, "2026-08-14");
  expect(await page.evaluate(() => window.pickerProbe.state.value)).toBe(
    "2026-08-14",
  );
  await expect(field).toHaveValue("14.08.2026");
  await page.evaluate(() => {
    window.pickerProbe.state.accept = false;
  });
  await choose(page, "2026-08-15");
  await expect(field).toHaveValue("14.08.2026");
  await expect(page.locator("[data-shlz-popover-trigger]")).toBeFocused();
  await expect(page.locator('[data-date="2026-08-14"]')).toHaveAttribute(
    "data-selected",
    "true",
  );
  await page.evaluate(() => {
    window.pickerProbe.state.value = "2026-08-18";
  });
  await expect(field).toHaveValue("18.08.2026");
  await expect(page.locator('[data-date="2026-08-18"]')).toHaveAttribute(
    "data-selected",
    "true",
  );
  expect(await page.evaluate(() => window.gridProbe.requests)).toEqual([
    { kind: "row", id: "details", expanded: true },
  ]);
  await expect(page.locator("#details")).toBeVisible();
  expect(
    await page.evaluate(() => {
      const host = document.querySelector("#picker");
      window.pickerProbe.app.unmount();
      host.dispatchEvent(
        new window.CustomEvent("shlz:date-picker-change", {
          detail: { mode: "single", value: "" },
        }),
      );
      return host.childElementCount;
    }),
  ).toBe(0);
  expect(await requests(page)).toEqual(["2026-08-14", "2026-08-15"]);
});

test("range: provisional Calendar start is not a picker commit", async ({
  page,
}) => {
  await mount(page, "range");
  await page.locator("#picker").evaluate((root) =>
    root.addEventListener("shlz:date-picker-change", ({ detail }) => {
      detail.value.start = "2000-01-01";
    }),
  );
  await choose(page, "2026-08-13");
  expect(await requests(page)).toEqual([]);
  await page.locator('[data-date="2026-08-16"]').click();
  expect(await requests(page)).toEqual([
    { start: "2026-08-13", end: "2026-08-16" },
  ]);
});

test("range: null field commit preserves editable start", async ({ page }) => {
  await mount(page, "range");
  const fields = page.getByRole("textbox");
  await fields.first().fill("17.08.2026");
  await fields.first().press("Enter");
  expect(await requests(page)).toEqual([null]);
  await fields.last().fill("12.08.2026");
  await fields.last().press("Enter");
  expect(await requests(page)).toEqual([
    null,
    { start: "2026-08-12", end: "2026-08-17" },
  ]);
});

test("keyboard acceptance, native reset and reactive policy replacement", async ({
  page,
}) => {
  await mount(page, "single");
  const trigger = page.locator("[data-shlz-popover-trigger]");
  const field = page.getByRole("textbox");
  await trigger.press("Enter");
  await expect(page.locator('[data-date="2026-08-12"]')).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  await expect(trigger).toBeFocused();
  await expect(field).toHaveValue("13.08.2026");
  await trigger.press("Enter");
  await expect(page.locator('[data-date="2026-08-13"]')).toBeFocused();
  await page.evaluate(() => document.querySelector("form").reset());
  await expect(field).toHaveValue("13.08.2026");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await field.focus();
  await page.evaluate(() =>
    Object.assign(window.pickerProbe.state.options, {
      min: "2026-08-14",
      required: true,
      isDateDisabled: (date) => date === "2026-08-16",
    }),
  );
  await expect(field).toBeFocused();
  await expect(field).toHaveJSProperty("required", true);
  await field.fill("16.08.2026");
  await field.press("Enter");
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await page.evaluate(() => (window.pickerProbe.state.options.readOnly = true));
  await expect(field).toHaveValue("13.08.2026");
  await expect(trigger).toBeDisabled();
  await page.evaluate(() => (window.pickerProbe.state.options.disabled = true));
  await expect(field).toBeDisabled();
  expect(await requests(page)).toEqual(["2026-08-13"]);
});
test("refused range restores end focus; in-place writes do not echo", async ({
  page,
}) => {
  await mount(page, "range");
  await page.evaluate(() =>
    Object.assign(window.pickerProbe.state, {
      accept: false,
      value: { start: "2026-08-11", end: "2026-08-15" },
    }),
  );
  const field = page.getByRole("textbox").last();
  await field.fill("17.08.2026");
  await field.press("Enter");
  await expect(field).toHaveValue("15.08.2026");
  await expect(field).toBeFocused();
  await page.evaluate(
    () => (window.pickerProbe.state.value.end = "2026-08-18"),
  );
  await expect(field).toHaveValue("18.08.2026");
  expect(await requests(page)).toEqual([
    { start: "2026-08-11", end: "2026-08-17" },
  ]);
});

async function checkContrast(locator) {
  const { ratio, fontSize, fontWeight } = await textContrastEvidence(locator);
  expect(ratio).toBeGreaterThanOrEqual(contrastThreshold(fontSize, fontWeight));
}

test("delivery consumer: responsive field, pointer states, keyboard and native ISO submission", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  const root = page.locator("#delivery-date-picker");
  const field = root.getByRole("textbox", { name: "Дата поставки" });
  const control = root.locator(".shlz-date-field__control");
  expect(await inspectComponentOccurrences(page, manifest)).toEqual({
    occurrences: ["date-picker-calendar-vue-delivery"],
    unclassifiedLegacy: [],
    diagnosticLegacy: 0,
  });
  const background = () =>
    control.evaluate((el) => window.getComputedStyle(el).backgroundColor);
  await checkContrast(field);
  const base = await background();
  await field.hover();
  await checkContrast(field);
  expect(await background()).not.toBe(base);
  await page.mouse.down();
  await expect(field).toBeFocused();
  await checkContrast(field);
  await page.mouse.up();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  const day = root.locator('[data-date="2026-08-12"]');
  await expect(day).toBeFocused();
  await checkContrast(day);
  await expect(day).toHaveCSS("outline-style", "solid");
  const box = await root.locator(".shlz-calendar").boundingBox();
  expect(box.width).toBe(280);
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(360);
  const { violations } = await new AxeBuilder({ page })
    .include("#delivery-date-picker")
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations).toEqual([]);
  const next = root.locator('[data-date="2026-08-14"]');
  await next.hover();
  await checkContrast(next);
  await page.mouse.down();
  await expect(next).toBeFocused();
  await checkContrast(next);
  await page.mouse.up();
  await expect(field).toHaveValue("14.08.2026");
  const form = page.getByRole("form", { name: "Срок поставки" });
  await expect(form.locator("output")).toHaveText("Поставка: 2026-08-14");
  expect(
    await form.evaluate((node) =>
      new window.FormData(node).get("deliveryDate"),
    ),
  ).toBe("2026-08-14");
});

for (const width of [360, 1280])
  test(`aggregate CSS retains last weekday at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await page.waitForFunction(() => window.consumerHydrated);
    await selectLastWeekday(page.locator("#delivery-date-picker"));
  });

test("range: narrow localized fields retain names and native values through reset", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await mount(page, "range");
  await page.evaluate(async () => {
    await import("/packages/styles/shlz.css");
    Object.assign(window.pickerProbe.state.options, {
      locale: "de-DE",
      size: "medium",
      label: "Erster möglicher Tag für die Lieferung der bestellten Artikel",
      startName: "from",
      endName: "to",
      monthCount: 2,
    });
  });
  const label = page.locator("#picker label").first();
  await expect(label).toHaveCSS("line-height", "15px");
  expect(await label.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  );
  const fields = page.getByRole("textbox");
  await fields.first().fill("12.08.2026");
  await fields.first().press("Enter");
  await fields.last().fill("17.08.2026");
  await fields.last().press("Enter");
  await page.evaluate(() => document.querySelector("form").reset());
  expect(
    await page
      .locator("form")
      .evaluate((form) => Object.fromEntries(new window.FormData(form))),
  ).toEqual({ from: "2026-08-12", to: "2026-08-17" });
  expect(await requests(page)).toEqual([
    null,
    { start: "2026-08-12", end: "2026-08-17" },
  ]);
});
