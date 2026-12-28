import { textContrastEvidence } from "../playwright/text-contrast.js";
import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-person-tag.json",
    import.meta.url,
  ),
);
const root = (page, id) =>
  page.locator(`[data-component-audit-id="vue-person-tag-${id}"]`);
test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});
test("hydrated identity preserves its root and decorative assets", async ({
  page,
}) => {
  const inventory = await expectClassifiedComponentOccurrences(page, manifest);
  expect(inventory.occurrences).toHaveLength(
    manifest.observedCounts.classifiedRoots,
  );
  const plain = root(page, "static");
  await expect(plain.locator("button")).toHaveCount(0);
  const recipient = root(page, "recipient");
  await page.evaluate(() =>
    window.recipients.update({
      name: "<Мария>",
      avatarSrc: "/packages/icons/dist/icons/user-1.svg",
    }),
  );
  await expect(recipient).toHaveText("<Мария>");
  await expect(
    recipient.getByRole("button", { name: "Удалить: <Мария>" }),
  ).toHaveAttribute("type", "button");
  await expect(recipient.locator(".shlz-tag__avatar")).toHaveAttribute(
    "src",
    /user-1.svg$/,
  );
  expect(
    await page.evaluate(
      () =>
        window.serverPersonTags.every(
          (node, i) =>
            node === document.querySelectorAll(".shlz-person-tag")[i],
        ) && window.serverPersonTags.length,
    ),
  ).toBe(manifest.occurrences.length);
  for (const tag of [plain, recipient, root(page, "stress")]) {
    await expect(tag).toHaveCSS("height", "30px");
    const contrast = await textContrastEvidence(
      tag.locator(".shlz-person-tag__label"),
    );
    expect(contrast.ratio).toBeGreaterThanOrEqual(4.5);
    await expect(tag).toHaveCSS("border-color", "rgb(209, 216, 223)");
    await expect(tag.locator(".shlz-tag__avatar")).toHaveCSS("width", "24px");
    for (const img of await tag.locator("img").all()) {
      await expect(img).toHaveAttribute("alt", "");
      await img.evaluate((n) => n.decode());
    }
  }
});
test("parent removes and restores once per activation across remounts", async ({
  page,
}) => {
  const section = page.getByRole("region", { name: "Получатели", exact: true });
  const button = root(page, "recipient").getByRole("button", {
    name: "Удалить: Анна Петрова",
  });
  const restore = section.getByRole("button", { name: "Вернуть получателя" });
  await button.hover();
  await expect(button).toHaveCSS("background-color", "rgba(11, 22, 35, 0.08)");
  await page.mouse.down();
  await expect(button).toHaveCSS("background-color", "rgba(11, 22, 35, 0.14)");
  for (const [i, key] of ["pointer", "Enter", "Space"].entries()) {
    if (key === "pointer") await page.mouse.up();
    else await button.press(key);
    await expect(button).toHaveCount(0);
    await expect(restore).toBeFocused();
    await expect(section.locator("output")).toHaveText(`Удалений: ${i + 1}`);
    await restore.click();
  }
});
test("narrow names yield to fixed actions, including keyboard focus and disabled", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 780 });
  const stress = root(page, "stress");
  const disabled = stress.getByRole("button");
  await expect(disabled).toBeDisabled();
  await expect(disabled).toHaveCSS("opacity", "0.4");
  await disabled.evaluate((n) => n.click());
  await expect(page.getByText("Удалений: 0", { exact: true })).toBeVisible();
  const recipient = root(page, "recipient");
  await page.evaluate(() =>
    window.recipients.update({
      name: "Екатерина Константинопольская-Смирнова",
      avatarSrc: "/packages/icons/dist/icons/user.svg",
    }),
  );
  await recipient.evaluate((n) => (n.style.width = "160px"));
  for (const tag of [stress, recipient]) {
    await expect(tag).toHaveCSS("width", "160px");
    expect(await tag.evaluate((n) => n.scrollWidth <= n.clientWidth)).toBe(
      true,
    );
    const label = tag.locator(".shlz-person-tag__label");
    await expect(label).toHaveCSS("text-overflow", "ellipsis");
    expect(await label.evaluate((n) => n.scrollWidth > n.clientWidth)).toBe(
      true,
    );
    for (const part of [
      tag.locator(".shlz-tag__avatar"),
      tag.getByRole("button"),
    ]) {
      await expect(part).toHaveCSS("width", "24px");
      await expect(part).toHaveCSS("height", "24px");
    }
    await expect(tag.locator(".shlz-tag__icon")).toHaveCSS("width", "16px");
  }
  const button = recipient.getByRole("button");
  await button.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS("outline", "rgb(37, 61, 152) solid 2px");
});
