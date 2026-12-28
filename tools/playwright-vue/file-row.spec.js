import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-file-row.json",
    import.meta.url,
  ),
);
const expectedRootCount = manifest.occurrences.length;
const consumer = (page) => page.locator("#reactive-file-row");
const update = (page, next) =>
  page.evaluate((value) => window.fileRows.update(value), next);
const read = (page) => page.evaluate(() => window.fileRows.read());

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrates classified native branches with current exposed elements", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(census.occurrences).toHaveLength(expectedRootCount);
  // These native titles repeat full filenames; they are not Tooltip triggers.
  const filenames = page.locator(
    ".shlz-file-row[data-component-audit-id^='vue-file-row-'] > .shlz-file-row__content > :is(a.shlz-file-row__primary, span.shlz-file-row__title)",
  );
  await expect(filenames).toHaveCount(expectedRootCount);
  for (const filename of await filenames.all()) {
    await expect(filename).toHaveAttribute(
      "title",
      await filename.textContent(),
    );
  }
  expect(
    await page.evaluate(
      () => window.serverFileRows.filter((node) => node.isConnected).length,
    ),
  ).toBe(expectedRootCount);
  const row = consumer(page);
  await expect(row).not.toHaveAttribute("role");
  await expect(row).not.toHaveAttribute("tabindex");
  const primary = row.getByRole("link", { name: "Quarterly report.pdf" });
  await expect(primary).toHaveAttribute("href", "/files/quarterly-report.pdf");
  await expect(primary).toHaveAttribute("title", "Quarterly report.pdf");
  expect(
    await page.evaluate(() => window.fileRows.read().element.isConnected),
  ).toBe(true);
  expect(
    await page.evaluate(() => window.fileRows.read().primary.tagName),
  ).toBe("A");

  await update(page, {
    name: "Meeting notes.txt",
    href: "  ",
    meta: "TXT · 4 KB",
    visual: null,
    actions: [],
  });
  await expect(row.getByText("Meeting notes.txt", { exact: true })).toHaveCount(
    1,
  );
  await expect(row.getByRole("link")).toHaveCount(0);
  await expect(row.locator(".shlz-file-row__visual")).toHaveCount(0);
  await expect(row.locator("button")).toHaveCount(0);
  expect(
    await page.evaluate(() => window.fileRows.read().primary.tagName),
  ).toBe("SPAN");
});

test("keeps commands application-owned and emits enabled action once", async ({
  page,
}) => {
  const row = consumer(page);
  const disabled = row.getByRole("button", { name: "Remove attachment" });
  await expect(disabled).toBeDisabled();
  await expect(disabled).toHaveCSS("opacity", "0.5");
  await expect(disabled).toHaveCSS("cursor", "not-allowed");
  await disabled.click({ force: true });
  expect((await read(page)).commands).toEqual([]);

  await update(page, {
    actions: [
      {
        id: "remove",
        label: "Remove attachment",
        icon: { name: "trash", spriteUrl: "/packages/icons/dist/sprite.svg" },
      },
    ],
  });
  const action = row.getByRole("button", { name: "Remove attachment" });
  await action.focus();
  await page.keyboard.press("Enter");
  expect((await read(page)).commands).toEqual([["remove", "click"]]);
  await expect(row.getByRole("link")).toHaveCount(0);
  await expect(action.locator("svg.shlz-icon")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
});

test("updates error association and survives teardown without stale listeners", async ({
  page,
}) => {
  const row = consumer(page);
  await update(page, { error: "First problem" });
  await expect(row).toHaveAttribute("aria-invalid", "true");
  const primary = row.locator(".shlz-file-row__primary");
  const description = await primary.getAttribute("aria-describedby");
  await expect(page.locator(`[id="${description}"]`)).toHaveText(
    "First problem",
  );
  await update(page, { error: "Different problem" });
  await expect(page.locator(`[id="${description}"]`)).toHaveText(
    "Different problem",
  );
  await update(page, { error: " " });
  await expect(row).not.toHaveAttribute("aria-invalid");
  await expect(primary).not.toHaveAttribute("aria-describedby");
  await expect(page.locator(`[id="${description}"]`)).toHaveCount(0);

  await page.evaluate(() => window.fileRows.toggle());
  await expect(row).toHaveCount(0);
  expect(await page.evaluate(() => window.fileRows.read().element)).toBeNull();
  await page.evaluate(() => window.fileRows.toggle());
  const remounted = consumer(page);
  await remounted.getByRole("button", { name: "Download attachment" }).click();
  expect((await read(page)).commands).toEqual([["download", "click"]]);
});

test("uses source geometry, real hover paint and contained narrow ellipsis", async ({
  page,
}) => {
  const row = consumer(page);
  expect((await row.boundingBox()).height).toBe(55);
  expect(
    await row.locator(".shlz-file-row__visual").boundingBox(),
  ).toMatchObject({
    width: 38,
    height: 38,
  });
  await expect(row).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await row.hover({ position: { x: 12, y: 12 } });
  await expect(row).toHaveCSS("background-color", "rgb(244, 246, 249)");
  await page.mouse.down();
  await expect(row).toHaveCSS("background-color", "rgb(244, 246, 249)");
  expect((await row.boundingBox()).height).toBe(55);
  await page.mouse.up();

  const primary = row.getByRole("link");
  const download = row.getByRole("button", { name: "Download attachment" });
  await download.focus();
  await page.keyboard.press("Shift+Tab");
  for (const control of [primary, download]) {
    await expect(control).toBeFocused();
    await expect(control).toHaveCSS("outline", "rgb(37, 61, 152) solid 2px");
    await expect(control).toHaveCSS("outline-offset", "2px");
    await page.keyboard.press("Tab");
  }
  await expect(
    row.getByRole("button", { name: "Remove attachment" }),
  ).not.toBeFocused();

  const stress = page.locator(
    '[data-component-audit-id="vue-file-row-stress"]',
  );
  expect((await stress.boundingBox()).height).toBe(73);
  expect((await stress.boundingBox()).width).toBe(220);
  const name = stress.locator(".shlz-file-row__primary");
  await expect(name).toHaveCSS("text-overflow", "ellipsis");
  await expect(name).toHaveCSS("white-space", "nowrap");
  expect(
    await name.evaluate((node) => node.scrollWidth > node.clientWidth),
  ).toBe(true);
  const rowBox = await stress.boundingBox();
  const actionsBox = await stress
    .locator(".shlz-file-row__actions")
    .boundingBox();
  expect(actionsBox.x + actionsBox.width).toBeLessThanOrEqual(
    rowBox.x + rowBox.width,
  );
});
