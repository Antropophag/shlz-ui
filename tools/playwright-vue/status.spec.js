import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-status.json",
    import.meta.url,
  ),
);
const requestStatus = (page) =>
  page.locator('[data-component-audit-id="vue-status-request"]');
const configure = (page, next) =>
  page.evaluate((value) => window.requestStatus.configure(value), next);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("all paint families retain server roots and the 30px pill contract", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(census.occurrences).toHaveLength(10);
  expect(
    await page.evaluate(
      () => window.serverStatuses.filter((node) => node.isConnected).length,
    ),
  ).toBe(10);

  const matrix = page.locator("#status-matrix");
  for (const paint of [
    "blue",
    "green",
    "bright-green",
    "source-blue",
    "orange",
    "purple",
    "cyan",
    "pink",
    "neutral",
  ]) {
    const root = matrix.locator(
      `[data-component-audit-id="vue-status-${paint}"]`,
    );
    await expect(root).toHaveCSS("min-height", "30px");
    await expect(root).toHaveCSS("font-size", "14px");
    await expect(root).toHaveCSS("line-height", "20px");
    await expect(root).toHaveCSS("white-space", "nowrap");
    await expect(root).toHaveCSS("border-radius", "100px");
    await expect(root).toHaveClass(
      paint === "blue" ? "shlz-status" : `shlz-status shlz-status--${paint}`,
    );
    expect((await textContrastEvidence(root)).ratio).toBeGreaterThanOrEqual(
      4.5,
    );
  }
});

test("reactive text and paint replacement retain the root and filter unsupported attributes", async ({
  page,
}) => {
  const root = requestStatus(page);
  expect(
    await page.evaluate(
      () => window.requestStatus.element() === window.serverRequestStatus,
    ),
  ).toBe(true);
  await expect(root).toHaveText(
    "На согласовании у руководителя отдела материально-технического снабжения",
  );
  await expect(root).toHaveClass(
    "shlz-status shlz-status--orange consumer-status",
  );
  await expect(root).toHaveAttribute("id", "request-status");
  await expect(root).toHaveAttribute("data-consumer-owned", "request");
  await expect(root).toHaveCSS("vertical-align", "middle");
  for (const name of ["role", "aria-live", "tabindex"])
    await expect(root).not.toHaveAttribute(name);

  await configure(page, {
    text: "Требуется дополнительное согласование ответственного подразделения",
    paint: "purple",
  });
  await expect(root).toHaveText(
    "Требуется дополнительное согласование ответственного подразделения",
  );
  await expect(root).toHaveClass(
    "shlz-status shlz-status--purple consumer-status",
  );
  expect(await page.evaluate(() => window.requestStatus.read())).toEqual({
    className: "shlz-status shlz-status--purple consumer-status",
    tagName: "SPAN",
    text: "Требуется дополнительное согласование ответственного подразделения",
  });
  expect(
    await page.evaluate(
      () => window.requestStatus.element() === window.serverRequestStatus,
    ),
  ).toBe(true);
});

test("long consumer text stays complete, static and scroll-contained at 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const label =
    "Требуется дополнительное согласование ответственного подразделения";
  await configure(page, { text: label, paint: "neutral" });
  const root = requestStatus(page);
  await expect(root).toHaveText(label);
  await expect(root).toHaveCSS("white-space", "nowrap");
  await expect(root).not.toHaveAttribute("title");
  await expect(root).not.toHaveAttribute("role");
  await expect(root).not.toHaveAttribute("aria-live");
  expect(await root.getAttribute("tabindex")).toBeNull();
  const dimensions = await root.evaluate((node) => ({
    height: node.getBoundingClientRect().height,
    parentClientWidth: node.parentElement.clientWidth,
    parentScrollWidth: node.parentElement.scrollWidth,
    viewportWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.height).toBe(30);
  expect(dimensions.parentScrollWidth).toBeGreaterThan(
    dimensions.parentClientWidth,
  );
  expect(dimensions.viewportWidth).toBe(320);
  await page.keyboard.press("Tab");
  await expect(root).not.toBeFocused();
});
