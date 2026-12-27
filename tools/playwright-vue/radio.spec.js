import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-radio.json",
    import.meta.url,
  ),
);
const read = (page) => page.evaluate(() => window.preferences.read());
const select = (page, value) =>
  page.evaluate((next) => window.preferences.select(next), value);
const formData = (page) =>
  page
    .locator("#preferences")
    .evaluate((form) => [...new window.FormData(form)]);
const edits = (value) => [
  ["input", value],
  ["model", value],
  ["change", value],
];

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrated native groups retain nodes, labels and independent models", async ({
  page,
}) => {
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(
    await page.evaluate(
      () => window.serverRadios.filter((node) => node.isConnected).length,
    ),
  ).toBe(census.occurrences.length);
  const group = page.getByRole("group", { name: "Доставка" });
  const backup = page.getByRole("group", { name: "Запасной способ" });
  await expect(group.getByRole("radio", { name: "Почтой" })).toBeChecked();
  await expect(backup.getByRole("radio", { name: "Самовывоз" })).toBeChecked();
  await group.getByText(/^Самовывоз/).click();
  await group.getByText(/^Самовывоз/).click();
  await expect(group.getByRole("radio", { name: "Почтой" })).not.toBeChecked();
  await expect(page.locator("#selected-delivery")).toHaveText(
    "Самовывоз из ближайшего пункта выдачи заказов",
  );
  expect(await read(page)).toEqual({
    delivery: "pickup",
    backup: "pickup",
    changes: edits("pickup"),
  });
  await backup.getByText("Почтой").click();
  expect(await formData(page)).toEqual([
    ["delivery", "pickup"],
    ["backup", "mail"],
  ]);
  await page.locator("#preferences").evaluate((form) => form.reset());
  expect(await formData(page)).toEqual([
    ["delivery", "mail"],
    ["backup", "pickup"],
  ]);
  expect((await read(page)).changes).toEqual([
    ...edits("pickup"),
    ...edits("mail"),
  ]);
});

test("native arrows skip disabled, Space selects and parent changes are silent", async ({
  page,
}) => {
  const mail = page.locator("#delivery-mail");
  const pickup = page.locator("#delivery-pickup");
  await page.evaluate(() => window.preferences.focus());
  await expect(mail).toBeFocused();
  await mail.press("ArrowRight");
  await expect(pickup).toBeFocused();
  await expect(pickup).toBeChecked();
  await expect(pickup).toHaveCSS("outline-style", "solid");
  await expect(pickup).toHaveCSS("outline-color", "rgb(37, 61, 152)");
  await expect(pickup).toHaveCSS("outline-offset", "2px");
  await pickup.press("ArrowLeft");
  await expect(mail).toBeChecked();
  for (const value of ["unknown", null]) {
    await select(page, value);
    await expect(mail).not.toBeChecked();
    expect(await formData(page)).toEqual([["backup", "pickup"]]);
  }
  await mail.press("Space");
  await expect(mail).toBeChecked();
  expect((await read(page)).changes).toEqual([
    ...edits("pickup"),
    ...edits("mail"),
    ...edits("mail"),
  ]);
});

test("source paints and wrapped labels at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const mail = page.locator("#delivery-mail");
  const courier = page.locator("#delivery-courier");
  const pickup = page.locator("#delivery-pickup");
  const dot = (radio) =>
    radio.evaluate((node) => {
      const style = window.getComputedStyle(node, "::before");
      return [
        style.width,
        style.height,
        style.backgroundColor,
        style.transform,
      ];
    });
  const blue = "rgb(37, 61, 152)";
  const muted = "rgb(115, 131, 190)";
  const visible = "matrix(1, 0, 0, 1, 0, 0)";
  await expect(pickup).toHaveCSS("border-top-color", "rgb(209, 216, 223)");
  expect((await dot(pickup))[3]).toBe("matrix(0, 0, 0, 0, 0, 0)");
  await pickup.click();
  await expect(pickup).toBeChecked();
  await expect(pickup).toHaveCSS("width", "20px");
  await expect(pickup).toHaveCSS("height", "20px");
  await expect(pickup).toHaveCSS("border-radius", "50%");
  await expect(pickup).toHaveCSS("border-top-color", blue);
  expect(await dot(pickup)).toEqual(["10px", "10px", blue, visible]);
  for (const radio of [mail, pickup]) {
    const label = radio.locator("..");
    expect((await textContrastEvidence(label)).ratio).toBeGreaterThanOrEqual(
      4.5,
    );
    expect(
      await label.evaluate((node) => node.getBoundingClientRect().right),
    ).toBeLessThanOrEqual(320);
  }
  await expect(courier).toBeDisabled();
  await expect(courier).toHaveCSS("border-top-color", "rgb(238, 240, 244)");
  const disabledLabel = await page.getByText("Курьером").boundingBox();
  await page.mouse.click(
    disabledLabel.x + disabledLabel.width / 2,
    disabledLabel.y + disabledLabel.height / 2,
  );
  await expect(pickup).toBeChecked();
  await select(page, "courier");
  await expect(courier).toBeChecked();
  await expect(courier).toHaveCSS("border-top-color", muted);
  expect(await dot(courier)).toEqual(["10px", "10px", muted, visible]);
  expect(await formData(page)).toEqual([["backup", "pickup"]]);
  expect((await read(page)).changes).toEqual(edits("pickup"));
});
