import { test, expect } from "@playwright/test";
import { collectHydrationErrors } from "./hydration.js";
import {
  readComponentAuditManifest,
  expectClassifiedComponentOccurrences,
} from "../playwright/component-audit.js";
import { textContrastEvidence } from "../playwright/text-contrast.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/vue-tabs.json",
    import.meta.url,
  ),
);
const orderTabs = (page) =>
  page.locator('[data-component-audit-id="vue-tabs-order"]');
const read = (page) => page.evaluate(() => window.tabs.read());
const configure = (page, next) =>
  page.evaluate((value) => window.tabs.configure(value), next);

test.beforeEach(async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expect(errors).toEqual([]);
});

test("hydrates all classified roots with stable scoped relationships", async ({
  page,
}) => {
  const expectedRootCount = manifest.occurrences.length;
  const census = await expectClassifiedComponentOccurrences(page, manifest);
  expect(census.occurrences).toHaveLength(expectedRootCount);
  expect(
    await page.evaluate(() =>
      window.serverTabs.map((node) => ({
        connected: node.isConnected,
        same: [...document.querySelectorAll(".shlz-tabs")].includes(node),
      })),
    ),
  ).toEqual(
    Array.from({ length: expectedRootCount }, () => ({
      connected: true,
      same: true,
    })),
  );
  const root = orderTabs(page);
  await expect(root).toHaveAttribute("id", "order-tabs");
  await expect(root).toHaveClass(/consumer-tabs/);
  await expect(root.getByRole("tablist")).toHaveAccessibleName(
    "Разделы заказа",
  );
  const relationships = await root.evaluate((node) =>
    [...node.querySelectorAll('[role="tab"]')].map((tab) => {
      const panel = [...node.querySelectorAll('[role="tabpanel"]')].find(
        (candidate) => candidate.id === tab.getAttribute("aria-controls"),
      );
      return {
        tabId: tab.id,
        panelId: panel?.id,
        labelledBy: panel?.getAttribute("aria-labelledby"),
      };
    }),
  );
  expect(
    new Set(relationships.flatMap(({ tabId, panelId }) => [tabId, panelId]))
      .size,
  ).toBe(relationships.length * 2);
  for (const relationship of relationships) {
    expect(relationship.panelId).toBeTruthy();
    expect(relationship.labelledBy).toBe(relationship.tabId);
  }
});

test("pointer requests one controlled update and disabled activation is inert", async ({
  page,
}) => {
  const root = orderTabs(page);
  await root.getByRole("tab", { name: "Доставка" }).click();
  await expect(root.getByRole("tab", { name: "Доставка" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  expect(await read(page)).toMatchObject({
    selected: "delivery",
    requests: ["delivery"],
  });
  const disabled = root.getByRole("tab", { name: "Архив" });
  await expect(disabled).toBeDisabled();
  await disabled.evaluate((node) => node.click());
  expect((await read(page)).requests).toEqual(["delivery"]);

  const uncontrolledFixture = page.locator(
    '[data-component-audit-id="vue-tabs-pill"]',
  );
  await uncontrolledFixture.getByRole("tab", { name: "Сводка" }).click();
  await expect(
    uncontrolledFixture.getByRole("tab", { name: "Доставка" }),
  ).toHaveAttribute("aria-selected", "true");
});

test("horizontal automatic activation wraps and skips disabled tabs once", async ({
  page,
}) => {
  const root = orderTabs(page);
  const summary = root.getByRole("tab", { name: "Сводка" });
  const delivery = root.getByRole("tab", { name: "Доставка" });
  const details = root.getByRole("tab", { name: "Подробные условия заказа" });
  await summary.focus();
  await summary.press("ArrowLeft");
  await expect(details).toBeFocused();
  await details.press("ArrowRight");
  await expect(summary).toBeFocused();
  await summary.press("End");
  await expect(details).toBeFocused();
  await details.press("Home");
  await expect(summary).toBeFocused();
  await summary.press("ArrowRight");
  await expect(delivery).toBeFocused();
  expect((await read(page)).requests).toEqual([
    "details/кириллица",
    "summary",
    "details/кириллица",
    "summary",
    "delivery",
  ]);
});

test("atomic prop replacement removes obsolete relationships without emitting", async ({
  page,
}) => {
  const before = await read(page);
  await configure(page, {
    items: [
      { id: "новый:id", label: "Новый раздел" },
      { id: "summary", label: "Обновлённая сводка", disabled: true },
    ],
    modelValue: "новый:id",
  });
  const root = orderTabs(page);
  await expect(root.getByRole("tab", { name: "Новый раздел" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(
    root.getByRole("tab", { name: "Обновлённая сводка" }),
  ).toBeDisabled();
  await expect(root.getByRole("tab", { name: "Доставка" })).toHaveCount(0);
  await expect(root.locator('[role="tabpanel"]')).toHaveCount(2);
  expect((await read(page)).requests).toEqual(before.requests);
});

test("remount leaves one response per click and keyboard move", async ({
  page,
}) => {
  const toggle = page.getByRole("button", { name: "Toggle tabs mount" });
  await toggle.click();
  await expect(orderTabs(page)).toHaveCount(0);
  await toggle.click();
  await orderTabs(page).getByRole("tab", { name: "Доставка" }).click();
  await orderTabs(page)
    .getByRole("tab", { name: "Доставка" })
    .press("ArrowRight");
  expect(await read(page)).toMatchObject({
    requests: ["delivery", "details/кириллица"],
    rootConnected: true,
  });
});

test("three variants retain source geometry and real interaction paint", async ({
  page,
}) => {
  const variants = [
    [
      "vue-tabs-underline",
      61,
      {
        selectedColor: "rgb(11, 22, 35)",
        selectedBackground: "rgba(0, 0, 0, 0)",
        hoverColor: "rgb(11, 22, 35)",
        hoverBackground: "rgba(0, 0, 0, 0)",
        disabledBackground: "rgba(0, 0, 0, 0)",
      },
    ],
    [
      "vue-tabs-pill",
      40,
      {
        selectedColor: "rgb(37, 61, 152)",
        selectedBackground: "rgb(223, 226, 240)",
        hoverColor: "rgb(37, 61, 152)",
        hoverBackground: "rgba(0, 0, 0, 0)",
        disabledBackground: "rgba(0, 0, 0, 0)",
      },
    ],
    [
      "vue-tabs-boxed-stress",
      39,
      {
        selectedColor: "rgb(37, 61, 152)",
        selectedBackground: "rgb(255, 255, 255)",
        hoverColor: "rgb(66, 91, 166)",
        hoverBackground: "rgb(250, 250, 250)",
        disabledBackground: "rgb(250, 250, 250)",
      },
    ],
  ];
  for (const [auditId, height, paint] of variants) {
    const root = page.locator(`[data-component-audit-id="${auditId}"]`);
    const selected = root.getByRole("tab", { selected: true });
    const inactive = root.getByRole("tab", { selected: false }).first();
    const disabled = root.getByRole("tab", { name: "Архив" });
    const box = await selected.boundingBox();
    expect(box.height).toBe(height);
    await expect(selected).toHaveCSS("color", paint.selectedColor);
    await expect(selected).toHaveCSS(
      "background-color",
      paint.selectedBackground,
    );
    expect((await textContrastEvidence(selected)).ratio).toBeGreaterThanOrEqual(
      4.5,
    );
    await page.mouse.move(0, 0);
    await expect(inactive).toBeEnabled();
    await expect(inactive).toHaveCSS("color", "rgb(11, 22, 35)");
    await expect(inactive).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    if (auditId === "vue-tabs-underline") {
      await expect(selected).toHaveCSS(
        "border-bottom-color",
        "rgb(37, 61, 152)",
      );
      await expect(inactive).toHaveCSS(
        "border-bottom-color",
        "rgba(0, 0, 0, 0)",
      );
    }
    await inactive.hover();
    await expect(inactive).toHaveCSS("color", paint.hoverColor);
    await expect(inactive).toHaveCSS("background-color", paint.hoverBackground);
    if (auditId === "vue-tabs-pill") {
      await expect(inactive).toHaveCSS("border-color", "rgb(209, 216, 223)");
    }
    expect((await textContrastEvidence(inactive)).ratio).toBeGreaterThanOrEqual(
      4.5,
    );
    await expect(disabled).toHaveCSS("color", "rgb(209, 216, 223)");
    await expect(disabled).toHaveCSS(
      "background-color",
      paint.disabledBackground,
    );
    await expect(disabled).toHaveCSS("cursor", "not-allowed");
    await selected.press("ArrowRight");
    const focused = root.locator('[role="tab"]:focus-visible');
    await expect(focused).toBeEnabled();
    await expect(focused).toHaveCSS("outline-style", "solid");
    await expect(focused).toHaveCSS("outline-width", "2px");
    await expect(focused).toHaveCSS("outline-color", "rgb(37, 61, 152)");
  }
});

test("custom labels stay accessibly named and long content survives 320px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const root = orderTabs(page);
  await expect(root.getByRole("tab", { name: "Сводка" })).toContainText("●");
  await expect(root.getByRole("tabpanel", { name: "Сводка" })).toContainText(
    "Действие: Сводка",
  );
  const stress = page.locator(
    '[data-component-audit-id="vue-tabs-boxed-stress"]',
  );
  expect(
    await stress.evaluate(
      (node) =>
        node.getBoundingClientRect().right <= window.innerWidth &&
        node.getBoundingClientRect().width > 0,
    ),
  ).toBe(true);
  await expect(
    stress.getByRole("tab", { name: "Подробные условия заказа" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    stress.getByRole("tabpanel", { name: "Подробные условия заказа" }),
  ).toBeVisible();
  for (const scale of ["100%", "200%"]) {
    await page.evaluate((size) => {
      document.documentElement.style.fontSize = size;
    }, scale);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
    const first = root.getByRole("tab").first();
    const last = root.getByRole("tab").last();
    await first.focus();
    await first.press("End");
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport();
    await last.press("Home");
    await expect(first).toBeInViewport();
  }
});
