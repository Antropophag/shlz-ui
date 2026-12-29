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
      body: `<!doctype html><script type="module" src="/@vite/env"></script><main>${markup}</main><aside>${table}</aside>`,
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
      return root.isConnected;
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
