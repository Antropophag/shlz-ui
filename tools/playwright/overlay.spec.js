import { expect, test } from "@playwright/test";
import { fixtureUrl } from "./fixture-url.js";
import {
  expectClassifiedComponentOccurrences,
  readComponentAuditManifest,
} from "./component-audit.js";
import { textContrastEvidence } from "./text-contrast.js";

const manifests = {
  modal: await readComponentAuditManifest(
    new globalThis.URL(
      "../../docs/component-audits/modal.json",
      import.meta.url,
    ),
  ),
  drawer: await readComponentAuditManifest(
    new globalThis.URL(
      "../../docs/component-audits/drawer.json",
      import.meta.url,
    ),
  ),
};
const executedStates = new Map([
  ["modal", new Set()],
  ["drawer", new Set()],
]);
const verifyMaterialState = async (component, state, assertion) => {
  await assertion();
  executedStates.get(component).add(state);
};
const expectMaterialStates = (component) => {
  expect([...executedStates.get(component)].sort()).toEqual(
    [...manifests[component].interactionEvidence.materialStates].sort(),
  );
};
const textContrast = (locator) =>
  locator.evaluate((element) => {
    const parse = (value) =>
      value
        .match(/[\d.]+/g)
        .map(Number)
        .slice(0, 3);
    const luminance = (channels) =>
      channels
        .map((channel) => {
          const normalized = channel / 255;
          return normalized <= 0.04045
            ? normalized / 12.92
            : ((normalized + 0.055) / 1.055) ** 2.4;
        })
        .reduce(
          (sum, channel, index) =>
            sum + channel * [0.2126, 0.7152, 0.0722][index],
          0,
        );
    const foreground = luminance(
      parse(globalThis.getComputedStyle(element).color),
    );
    const background = luminance(
      parse(
        globalThis.getComputedStyle(
          element.closest(".shlz-modal__surface, .shlz-drawer__surface"),
        ).backgroundColor,
      ),
    );
    return (
      (Math.max(foreground, background) + 0.05) /
      (Math.min(foreground, background) + 0.05)
    );
  });
const verifyModalStatus = async (page, state, color) => {
  await page
    .getByRole("button", { name: state, exact: true })
    .evaluate((button) => button.click());
  const dialog = page.locator(`#showcase-${state}`);
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".shlz-modal__variant-icon")).toHaveCSS(
    "color",
    color,
  );
  expect(await textContrast(dialog.locator("h2"))).toBeGreaterThanOrEqual(4.5);
  expect(
    (await textContrastEvidence(dialog.locator("p"))).ratio,
  ).toBeGreaterThanOrEqual(4.5);
  await page.keyboard.press("Escape");
};
const expectOccurrenceSubset = async (page, component, ids, diagnostics) =>
  expectClassifiedComponentOccurrences(page, {
    ...manifests[component],
    occurrences: manifests[component].occurrences.filter(({ id }) =>
      ids.includes(id),
    ),
    diagnosticOccurrenceCount: diagnostics,
  });

test.beforeEach(async ({ page }) => {
  await page.goto("/?full=1");
  await page.waitForFunction(
    () => window.__shlzShowcaseLoader?.state === "ready",
  );
});

test("Modal and Drawer occurrence guards classify Showcase and plain HTML roots", async ({
  page,
}) => {
  await expectOccurrenceSubset(
    page,
    "modal",
    manifests.modal.occurrences
      .map(({ id }) => id)
      .filter((id) => id !== "modal-plain-html"),
    5,
  );
  await expectOccurrenceSubset(
    page,
    "drawer",
    ["drawer-showcase", "drawer-data-workspace"],
    1,
  );
  await page.goto(fixtureUrl("plain-html.html"));
  await expectOccurrenceSubset(page, "modal", ["modal-plain-html"], 0);
  await expectOccurrenceSubset(page, "drawer", ["drawer-plain-html"], 0);
});

test("overlay occurrence guard detects an unclassified native root", async ({
  page,
}) => {
  await page.evaluate(() => {
    const dialog = document.createElement("dialog");
    dialog.dataset.shlzModal = "";
    dialog.innerHTML = '<div class="shlz-modal__surface"></div>';
    document.body.append(dialog);
  });
  await expect(
    expectOccurrenceSubset(
      page,
      "modal",
      manifests.modal.occurrences
        .map(({ id }) => id)
        .filter((id) => id !== "modal-plain-html"),
      5,
    ),
  ).rejects.toThrow();
});

test("Modal and Drawer execute their strict material-state ledgers", async ({
  page,
}) => {
  await verifyMaterialState("modal", "basic-open", async () => {
    const { dialog } = await openModal(page);
    await expect(dialog.locator(".shlz-modal__surface")).toHaveCSS(
      "border-radius",
      "16px",
    );
    await page.keyboard.press("Escape");
  });
  await verifyMaterialState("modal", "info-open", async () => {
    await page.getByRole("button", { name: "Подтверждение" }).click();
    await expect(page.locator("#showcase-confirm")).toBeVisible();
    await page.keyboard.press("Escape");
  });
  await verifyMaterialState("modal", "success-open", () =>
    verifyModalStatus(page, "success", "rgb(37, 152, 62)"),
  );
  await verifyMaterialState("modal", "warning-open", () =>
    verifyModalStatus(page, "warning", "rgb(212, 126, 46)"),
  );
  await verifyMaterialState("modal", "error-open", () =>
    verifyModalStatus(page, "error", "rgb(204, 31, 31)"),
  );
  await verifyMaterialState("modal", "focus-visible", async () => {
    const { dialog } = await openModal(page);
    await page.keyboard.press("Shift+Tab");
    const close = dialog.getByRole("button", { name: "Закрыть" });
    await expect(close).toBeFocused();
    await expect(close).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Escape");
  });
  await verifyMaterialState("modal", "long-content", async () => {
    const { dialog } = await openModal(page);
    const body = dialog.locator(".shlz-modal__body");
    await body.evaluate(
      (element) => (element.scrollTop = element.scrollHeight),
    );
    await expect
      .poll(() => body.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
    await page.keyboard.press("Escape");
  });
  await verifyMaterialState("modal", "narrow-layout", async () => {
    await page.setViewportSize({ width: 360, height: 640 });
    const { dialog } = await openModal(page);
    expect((await dialog.boundingBox()).width).toBeLessThanOrEqual(344);
    await page.keyboard.press("Escape");
    await page.setViewportSize({ width: 1440, height: 1000 });
  });
  expectMaterialStates("modal");

  await verifyMaterialState("drawer", "dismissible-open", async () => {
    const { dialog } = await openDrawer(page);
    await expect(dialog).toHaveAttribute("data-shlz-drawer-backdrop-close", "");
    await page.keyboard.press("Escape");
  });
  await verifyMaterialState("drawer", "non-dismissible-open", async () => {
    await page.getByRole("button", { name: /Фильтры/ }).click();
    const dialog = page.locator("#workspace-filter-drawer");
    await expect(dialog).not.toHaveAttribute(
      "data-shlz-drawer-backdrop-close",
      "",
    );
    await page.keyboard.press("Escape");
  });
  await verifyMaterialState("drawer", "focus-visible", async () => {
    const { dialog } = await openDrawer(page);
    await page.keyboard.press("Shift+Tab");
    const close = dialog.getByRole("button", { name: "Закрыть" });
    await expect(close).toBeFocused();
    await expect(close).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Escape");
  });
  await verifyMaterialState("drawer", "long-content", async () => {
    const { dialog } = await openDrawer(page);
    const body = dialog.locator(".shlz-drawer__body");
    await body.evaluate(
      (element) => (element.scrollTop = element.scrollHeight),
    );
    await expect
      .poll(() => body.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
    await page.keyboard.press("Escape");
  });
  await verifyMaterialState("drawer", "narrow-layout", async () => {
    await page.setViewportSize({ width: 390, height: 700 });
    const { dialog } = await openDrawer(page);
    expect((await dialog.boundingBox()).width).toBe(390);
    await page.keyboard.press("Escape");
  });
  expectMaterialStates("drawer");
});

async function openModal(page) {
  const trigger = page.getByRole("button", { name: "Открыть Modal" });
  const dialog = page.locator("#showcase-modal");
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveJSProperty("open", true);
  await expect
    .poll(() => dialog.evaluate((element) => element.matches(":modal")))
    .toBe(true);
  return { trigger, dialog };
}

async function openDrawer(page) {
  const trigger = page.getByRole("button", { name: "Открыть Drawer" });
  const dialog = page.locator("#showcase-drawer");
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(dialog).toBeVisible();
  return { trigger, dialog };
}

test(
  "modal uses native focus containment, Escape and return focus",
  { tag: "@smoke" },
  async ({ page }) => {
    const { trigger, dialog } = await openModal(page);
    await expect(page.locator("#modal-autofocus")).toBeFocused();

    const focusDidNotReachBackground = async () =>
      page.evaluate(() => {
        const modal = document.querySelector("#showcase-modal");
        const active = document.activeElement;
        return active === document.body || modal.contains(active);
      });
    for (let index = 0; index < 8; index += 1) {
      await page.keyboard.press("Tab");
      expect(await focusDidNotReachBackground()).toBe(true);
    }
    await page.keyboard.press("Shift+Tab");
    expect(await focusDidNotReachBackground()).toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  },
);

test("modal supports explicit close, opt-in backdrop and native dialog form", async ({
  page,
}) => {
  let opened = await openModal(page);
  await opened.dialog.getByRole("button", { name: "Сохранить" }).click();
  await expect(opened.dialog).toBeHidden();
  await expect(opened.dialog).toHaveJSProperty("returnValue", "save");

  opened = await openModal(page);
  const surface = opened.dialog.locator(".shlz-modal__surface");
  const box = await surface.boundingBox();
  await page.mouse.click(box.x - 12, box.y + 10);
  await expect(opened.dialog).toBeHidden();

  const confirmTrigger = page.getByRole("button", { name: "Подтверждение" });
  await confirmTrigger.click();
  const confirm = page.locator("#showcase-confirm");
  await confirm.getByRole("button", { name: "Подтвердить" }).click();
  await expect(confirm).toBeHidden();
  await expect(confirm).toHaveJSProperty("returnValue", "confirm");
  await expect(confirmTrigger).toBeFocused();
});

test("non-dismissible modal backdrop blocks background interaction", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Подтверждение" });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const dialog = page.locator("#showcase-confirm");
  let backgroundClicks = 0;
  await page.exposeFunction("recordBackgroundClick", () => {
    backgroundClicks += 1;
  });
  await page.evaluate(() => {
    document
      .querySelector('[data-shlz-modal-trigger="showcase-modal"]')
      .addEventListener("click", window.recordBackgroundClick);
  });
  const background = page.getByRole("button", { name: "Открыть Modal" });
  const backgroundBox = await background.boundingBox();
  await page.mouse.click(
    backgroundBox.x + backgroundBox.width / 2,
    backgroundBox.y + backgroundBox.height / 2,
  );
  await expect(dialog).toBeVisible();
  expect(backgroundClicks).toBe(0);
});

test("modal body scrolls while header and footer remain fixed", async ({
  page,
}) => {
  const { dialog } = await openModal(page);
  const body = dialog.locator(".shlz-modal__body");
  const header = dialog.locator(".shlz-modal__header");
  const footer = dialog.locator(".shlz-modal__footer");
  const before = {
    header: await header.boundingBox(),
    footer: await footer.boundingBox(),
  };
  await body.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect
    .poll(() => body.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0);
  expect((await header.boundingBox()).y).toBeCloseTo(before.header.y, 0);
  expect((await footer.boundingBox()).y).toBeCloseTo(before.footer.y, 0);
});

test("modal native fallback focus and backdrop gesture state stay cycle-local", async ({
  page,
}) => {
  const confirmTrigger = page.getByRole("button", { name: "Подтверждение" });
  await confirmTrigger.click();
  const confirm = page.locator("#showcase-confirm");
  await expect(confirm).toBeVisible();
  expect(
    await confirm.evaluate((dialog) => dialog.contains(document.activeElement)),
  ).toBe(true);
  await page.keyboard.press("Escape");

  const { dialog } = await openModal(page);
  const surface = dialog.locator(".shlz-modal__surface");
  const box = await surface.boundingBox();
  await page.mouse.move(box.x + 12, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x - 12, box.y + 12);
  await page.mouse.up();
  await expect(dialog).toBeVisible();

  await page.mouse.move(box.x - 12, box.y + 12);
  await page.mouse.down();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.evaluate(() => window.__shlzEnhanceModals()[0].open());
  await expect(dialog).toBeVisible();
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
});

test("modal backdrop dismissal requires one uncancelled pointer gesture", async ({
  page,
}) => {
  const { dialog } = await openModal(page);
  const surface = dialog.locator(".shlz-modal__surface");
  const box = await surface.boundingBox();
  const point = { x: box.x - 12, y: box.y + 12 };
  const dispatch = (type, pointerId) =>
    dialog.dispatchEvent(type, {
      pointerId,
      clientX: point.x,
      clientY: point.y,
    });

  await dispatch("pointerdown", 41);
  await dispatch("pointerup", 42);
  await expect(dialog).toBeVisible();

  await dispatch("pointerdown", 43);
  await dispatch("pointercancel", 43);
  await dispatch("pointerup", 43);
  await expect(dialog).toBeVisible();

  await dispatch("pointerdown", 44);
  await dispatch("pointerup", 44);
  await expect(dialog).toBeHidden();
});

test("destroy removes modal trigger behavior", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Открыть Modal" });
  await trigger.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.__shlzModalControllers[0].destroy());
  await trigger.click();
  await expect(page.locator("#showcase-modal")).toBeHidden();
});

test("destroy while open completes close cleanup before listener teardown", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Открыть Modal" });
  const dialog = page.locator("#showcase-modal");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");

  const state = await page.evaluate(() => {
    window.__shlzModalControllers[0].destroy();
    return {
      open: document.querySelector("#showcase-modal").open,
      expanded: document
        .querySelector('[data-shlz-modal-trigger="showcase-modal"]')
        .getAttribute("aria-expanded"),
      openerFocused:
        document.activeElement ===
        document.querySelector('[data-shlz-modal-trigger="showcase-modal"]'),
    };
  });
  expect(state).toEqual({
    open: false,
    expanded: "false",
    openerFocused: true,
  });
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        globalThis.requestAnimationFrame(() => resolve()),
      ),
  );
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
  await expect(dialog).toBeHidden();
});

test("repeated modal enhancement keeps one owner and one teardown", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Открыть Modal" });
  await trigger.scrollIntoViewIfNeeded();
  const sameOwner = await page.evaluate(() => {
    const first = window.__shlzModalControllers[0];
    const repeated = window.__shlzEnhanceModals()[0];
    window.__wave7RepeatedModal = repeated;
    return first === repeated;
  });
  expect(sameOwner).toBe(true);

  await page.evaluate(() => window.__wave7RepeatedModal.destroy());
  await trigger.click();
  await expect(page.locator("#showcase-modal")).toBeHidden();
});

for (const family of ["modal", "drawer"]) {
  test(`${family} ignores queued close after same-task reopen`, async ({
    page,
  }) => {
    const dialog = page.locator(`#showcase-${family}`);
    const trigger = page.locator(
      `[data-shlz-${family}-trigger="showcase-${family}"]`,
    );
    await trigger.evaluate(async (button, family) => {
      const controller =
        family === "modal"
          ? window.__shlzModalControllers[0]
          : window.__shlzDrawerControllers[0];
      const dialog = document.getElementById(`showcase-${family}`);
      const closed = new Promise((resolve) =>
        dialog.addEventListener("close", resolve, { once: true }),
      );
      controller.open(button);
      controller.close();
      button.blur();
      controller.open(button);
      await closed;
    }, family);
    await expect(dialog).toBeVisible();
    expect(await trigger.getAttribute("aria-expanded")).toBe("true");
    await expect(dialog.locator(":focus")).toHaveCount(1);
    await dialog.evaluate((element) => element.close());
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();

    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).toBeFocused();
  });
}

test("modal reopen uses only the current eligible opener", async ({ page }) => {
  const dialog = page.locator("#showcase-modal");
  const first = page.getByRole("button", { name: "Открыть Modal" });
  const second = page.getByRole("button", { name: "Подтверждение" });
  await first.click();
  await first.evaluate((button) =>
    button.setAttribute("aria-disabled", "true"),
  );
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(first).not.toBeFocused();

  await page.evaluate(() => {
    const trigger = document.querySelector(
      '[data-shlz-modal-trigger="showcase-confirm"]',
    );
    window.__shlzModalControllers[0].open(trigger);
  });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(second).toBeFocused();
});

test("repeated drawer enhancement has one owner and isolated teardown", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Открыть Drawer" });
  const sameOwner = await page.evaluate(() => {
    const first = window.__shlzDrawerControllers[0];
    const repeated = window.__shlzEnhanceDrawers()[0];
    window.__wave7RepeatedDrawer = repeated;
    return first === repeated;
  });
  expect(sameOwner).toBe(true);
  await page.evaluate(() => window.__wave7RepeatedDrawer.destroy());
  await trigger.click();
  await expect(page.locator("#showcase-drawer")).toBeHidden();
});

test("stale destroy cannot delete a newer Modal or Drawer owner", async ({
  page,
}) => {
  const result = await page.evaluate(() => {
    const staleModal = window.__shlzModalControllers[0];
    staleModal.destroy();
    const currentModal = window.__shlzEnhanceModals()[0];
    staleModal.destroy();
    const repeatedModal = window.__shlzEnhanceModals()[0];

    const staleDrawer = window.__shlzDrawerControllers[0];
    staleDrawer.destroy();
    const currentDrawer = window.__shlzEnhanceDrawers()[0];
    staleDrawer.destroy();
    const repeatedDrawer = window.__shlzEnhanceDrawers()[0];
    return {
      modal: currentModal === repeatedModal,
      drawer: currentDrawer === repeatedDrawer,
    };
  });
  expect(result).toEqual({ modal: true, drawer: true });
});

test("overlay instances isolate triggers, return values and stale openers", async ({
  page,
}) => {
  const modal = page.locator("#showcase-modal");
  const modalTrigger = page.getByRole("button", { name: "Открыть Modal" });
  await modalTrigger.click();
  await modal.getByRole("button", { name: "Сохранить" }).click();
  await expect(modal).toHaveJSProperty("returnValue", "save");
  await modalTrigger.click();
  await expect(modal).toHaveJSProperty("returnValue", "");
  await page.keyboard.press("Escape");

  await page
    .getByRole("button", { name: "success", exact: true })
    .evaluate((button) => button.click());
  const success = page.locator("#showcase-success");
  await expect(success).toBeVisible();
  await expect(modal).toBeHidden();
  await expect(modalTrigger).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Escape");

  const staleResults = await page.evaluate(async () => {
    const controller = window.__shlzEnhanceModals()[0];
    const disconnected = document.createElement("button");
    document.body.append(disconnected);
    disconnected.focus();
    let disconnectedFocusCalls = 0;
    disconnected.focus = () => {
      disconnectedFocusCalls += 1;
    };
    controller.open(disconnected);
    disconnected.remove();
    controller.close();
    await new Promise((resolve) => globalThis.requestAnimationFrame(resolve));

    const disabled = document.createElement("button");
    document.body.append(disabled);
    disabled.focus();
    let disabledFocusCalls = 0;
    disabled.focus = () => {
      disabledFocusCalls += 1;
    };
    controller.open(disabled);
    disabled.disabled = true;
    controller.close();
    await new Promise((resolve) => globalThis.requestAnimationFrame(resolve));
    const disabledFocused = document.activeElement === disabled;
    disabled.remove();

    const ariaDisabled = document.createElement("button");
    document.body.append(ariaDisabled);
    ariaDisabled.focus();
    let ariaDisabledFocusCalls = 0;
    ariaDisabled.focus = () => {
      ariaDisabledFocusCalls += 1;
    };
    controller.open(ariaDisabled);
    ariaDisabled.setAttribute("aria-disabled", "true");
    controller.close();
    await new Promise((resolve) => globalThis.requestAnimationFrame(resolve));
    const ariaDisabledFocused = document.activeElement === ariaDisabled;
    ariaDisabled.remove();

    return {
      disconnectedFocusCalls,
      disabledFocusCalls,
      ariaDisabledFocusCalls,
      disabledFocused,
      ariaDisabledFocused,
      dialogOpen: document.querySelector("#showcase-modal").open,
    };
  });
  expect(staleResults).toEqual({
    disconnectedFocusCalls: 0,
    disabledFocusCalls: 0,
    ariaDisabledFocusCalls: 0,
    disabledFocused: false,
    ariaDisabledFocused: false,
    dialogOpen: false,
  });
});

test("off-screen material triggers are excluded from sequential focus", async ({
  page,
}) => {
  const triggers = page.locator(".shlz-wave7-material-trigger");
  await expect(triggers).toHaveCount(3);
  for (const trigger of await triggers.all()) {
    await expect(trigger).toHaveAttribute("tabindex", "-1");
  }

  const previousFocusable = await triggers.first().evaluateHandle((trigger) => {
    const elements = [...document.querySelectorAll("*")];
    for (let index = elements.indexOf(trigger) - 1; index >= 0; index -= 1) {
      const candidate = elements[index];
      if (
        candidate instanceof globalThis.HTMLElement &&
        candidate.tabIndex >= 0
      )
        return candidate;
    }
    return null;
  });
  await previousFocusable.asElement().focus();
  await page.keyboard.press("Tab");
  expect(
    await triggers.evaluateAll((elements) =>
      elements.every((element) => element !== document.activeElement),
    ),
  ).toBe(true);
});

test("Data Workspace Drawer owns modal focus and stress geometry, not filter state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 320 });
  const trigger = page.getByRole("button", { name: /Фильтры/ });
  await trigger.click();
  const drawer = page.locator("#workspace-filter-drawer");
  await expect(drawer).toBeVisible();
  expect(
    await drawer.evaluate((element) =>
      element.contains(document.activeElement),
    ),
  ).toBe(true);
  expect((await drawer.boundingBox()).width).toBe(360);
  const body = drawer.locator(".shlz-drawer__body");
  expect(
    await body.evaluate(
      (element) => element.scrollHeight >= element.clientHeight,
    ),
  ).toBe(true);
  await drawer.getByRole("button", { name: "Закрыть" }).click();
  await expect(trigger).toBeFocused();
});

test("drawer is a right-side modal with native focus and scrolling", async ({
  page,
}) => {
  const { trigger, dialog } = await openDrawer(page);
  await expect(dialog.locator("input")).toBeFocused();
  const box = await dialog.boundingBox();
  const viewport = page.viewportSize();
  expect(box.x + box.width).toBeCloseTo(viewport.width, 0);
  expect(box.width).toBe(420);

  const body = dialog.locator("[data-drawer-scroll]");
  await body.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect
    .poll(() => body.evaluate((element) => element.scrollTop))
    .toBeGreaterThan(0);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("drawer close, backdrop, narrow viewport and destroy remain native", async ({
  page,
}) => {
  let opened = await openDrawer(page);
  await opened.dialog.getByRole("button", { name: "Применить" }).click();
  await expect(opened.dialog).toBeHidden();

  opened = await openDrawer(page);
  const desktopSurfaceBox = await opened.dialog
    .locator(".shlz-drawer__surface")
    .boundingBox();
  await page.mouse.click(desktopSurfaceBox.x - 12, desktopSurfaceBox.y + 10);
  await expect(opened.dialog).toBeHidden();

  await page.setViewportSize({ width: 390, height: 700 });
  opened = await openDrawer(page);
  expect((await opened.dialog.boundingBox()).width).toBe(390);
  await page.keyboard.press("Escape");
  await expect(opened.dialog).toBeHidden();

  await page.evaluate(() => window.__shlzDrawerControllers[0].destroy());
  await opened.trigger.click();
  await expect(opened.dialog).toBeHidden();
});

test("Drawer backdrop drag and stale gesture reset match Modal", async ({
  page,
}) => {
  const { dialog } = await openDrawer(page);
  const surface = dialog.locator(".shlz-drawer__surface");
  const box = await surface.boundingBox();
  const point = { x: box.x - 12, y: box.y + 12 };
  const dispatch = (type, pointerId) =>
    dialog.dispatchEvent(type, {
      pointerId,
      clientX: point.x,
      clientY: point.y,
    });
  await dispatch("pointerdown", 51);
  await dispatch("pointerup", 52);
  await expect(dialog).toBeVisible();
  await dispatch("pointerdown", 53);
  await dispatch("pointercancel", 53);
  await dispatch("pointerup", 53);
  await expect(dialog).toBeVisible();

  await page.mouse.move(box.x + 12, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x - 12, box.y + 12);
  await page.mouse.up();
  await expect(dialog).toBeVisible();

  await page.mouse.move(box.x - 12, box.y + 12);
  await page.mouse.down();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.evaluate(() => window.__shlzEnhanceDrawers()[0].open());
  await expect(dialog).toBeVisible();
  await page.mouse.up();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
});

test("two Drawer instances isolate ARIA, return value and current opener", async ({
  page,
}) => {
  const showcaseTrigger = page.getByRole("button", { name: "Открыть Drawer" });
  const workspaceTrigger = page.getByRole("button", { name: /Фильтры/ });
  const showcase = page.locator("#showcase-drawer");
  const workspace = page.locator("#workspace-filter-drawer");

  await showcaseTrigger.click();
  await showcase.getByRole("button", { name: "Применить" }).click();
  await expect(showcase).toHaveJSProperty("returnValue", "apply");
  await expect(showcaseTrigger).toBeFocused();
  await expect(workspaceTrigger).toHaveAttribute("aria-expanded", "false");

  await workspaceTrigger.click();
  await expect(workspace).toBeVisible();
  await expect(showcase).toBeHidden();
  await expect(showcaseTrigger).toHaveAttribute("aria-expanded", "false");
  await workspace.getByRole("button", { name: "Закрыть" }).click();
  await expect(workspaceTrigger).toBeFocused();

  await showcaseTrigger.click();
  await expect(showcase).toHaveJSProperty("returnValue", "");
  await page.keyboard.press("Escape");
});

for (const [name, selector] of [
  ["Dropdown внутри Modal", "#modal-menu"],
  ["Tooltip внутри Modal", "#modal-tooltip"],
  ["Popover внутри Modal", "#modal-popover"],
]) {
  test(`${name} remains visible in the dialog top layer and owns first Escape`, async ({
    page,
  }) => {
    const { dialog } = await openModal(page);
    const trigger = dialog.getByRole("button", { name });
    if (name.startsWith("Tooltip")) await trigger.focus();
    else await trigger.click();
    const floating = page.locator(selector);
    await expect(floating).toBeVisible();
    const floatingBox = await floating.boundingBox();
    const viewport = page.viewportSize();
    expect(floatingBox.x).toBeGreaterThanOrEqual(8);
    expect(floatingBox.x + floatingBox.width).toBeLessThanOrEqual(
      viewport.width - 8,
    );
    if (name.startsWith("Popover")) {
      await floating.evaluate((element) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Действие Popover";
        element.append(button);
      });
      await floating.getByRole("button", { name: "Действие Popover" }).click();
      await expect(dialog).toBeVisible();
      await expect
        .poll(() =>
          dialog.evaluate((element) =>
            element.contains(document.activeElement),
          ),
        )
        .toBe(true);
    }
    await page.keyboard.press("Escape");
    await expect(floating).toBeHidden();
    await expect(dialog).toBeVisible();
    await expect
      .poll(() =>
        dialog.evaluate((element) => element.contains(document.activeElement)),
      )
      .toBe(true);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    await openModal(page);
    if (name.startsWith("Tooltip")) await trigger.focus();
    else await trigger.click();
    await expect(floating).toBeVisible();
    await page.keyboard.press("Escape");
    await page.evaluate((nestedName) => {
      const collections = nestedName.startsWith("Dropdown")
        ? [window.__shlzDropdownControllers]
        : nestedName.startsWith("Tooltip")
          ? [window.__shlzTooltipControllers]
          : [window.__shlzPopoverControllers];
      const controller = collections[0].find((item) =>
        (item.trigger ?? item.root).textContent.includes(nestedName),
      );
      controller.destroy();
    }, name);
    if (name.startsWith("Tooltip")) await trigger.focus();
    else await trigger.click();
    await expect(floating).toBeHidden();
    await expect(dialog).toBeVisible();
  });
}

for (const [name, selector] of [
  ["Dropdown внутри Modal", "#modal-menu"],
  ["Tooltip внутри Modal", "#modal-tooltip"],
  ["Popover внутри Modal", "#modal-popover"],
]) {
  test(`${name} composes inside Drawer and preserves one-layer Escape`, async ({
    page,
  }) => {
    const { dialog } = await openDrawer(page);
    await page.evaluate((nestedName) => {
      const modal = document.querySelector("#showcase-modal");
      const drawerBody = document.querySelector(
        "#showcase-drawer .shlz-drawer__body",
      );
      const trigger = [...modal.querySelectorAll("button")].find(
        (button) => button.textContent.trim() === nestedName,
      );
      const controlled =
        trigger.getAttribute("aria-controls") ??
        trigger.dataset.shlzTooltipTrigger;
      drawerBody.append(trigger, document.getElementById(controlled));
    }, name);
    const trigger = dialog.getByRole("button", { name });
    if (name.startsWith("Tooltip")) await trigger.focus();
    else await trigger.click();
    const floating = page.locator(selector);
    await expect(floating).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(floating).toBeHidden();
    await expect(dialog).toBeVisible();
    await expect
      .poll(() =>
        dialog.evaluate((element) => element.contains(document.activeElement)),
      )
      .toBe(true);
    if (name.startsWith("Popover")) {
      await floating.evaluate((element) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Действие Drawer Popover";
        element.append(button);
      });
      await trigger.click();
      await floating
        .getByRole("button", { name: "Действие Drawer Popover" })
        .click();
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(floating).toBeHidden();
    }
    await trigger.click();
    await expect(floating).toBeVisible();
    await page.keyboard.press("Escape");
    const idempotent = await page.evaluate((nestedName) => {
      const controllers = nestedName.startsWith("Dropdown")
        ? window.__shlzDropdownControllers
        : nestedName.startsWith("Tooltip")
          ? window.__shlzTooltipControllers
          : window.__shlzPopoverControllers;
      const enhance = nestedName.startsWith("Dropdown")
        ? window.__shlzEnhanceDropdowns
        : nestedName.startsWith("Tooltip")
          ? window.__shlzEnhanceTooltips
          : window.__shlzEnhancePopovers;
      const current = controllers.find((item) =>
        (item.trigger ?? item.root).textContent.includes(nestedName),
      );
      const repeated = enhance().find((item) =>
        (item.trigger ?? item.root).textContent.includes(nestedName),
      );
      current.destroy();
      return current === repeated;
    }, name);
    expect(idempotent).toBe(true);
    if (name.startsWith("Tooltip")) await trigger.focus();
    else await trigger.click();
    await expect(floating).toBeHidden();
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
}

test("modal, long content, drawer and nested floating visuals", async ({
  page,
}) => {
  let opened = await openModal(page);
  await expect(page).toHaveScreenshot("modal.png");
  await opened.dialog.locator(".shlz-modal__body").evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(page).toHaveScreenshot("modal-long-content.png");
  await opened.dialog
    .getByRole("button", { name: "Popover внутри Modal" })
    .click();
  await expect(page).toHaveScreenshot("modal-nested-popover.png");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");

  opened = await openDrawer(page);
  await expect(page).toHaveScreenshot("drawer.png");
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 390, height: 700 });
  await openDrawer(page);
  await expect(page).toHaveScreenshot("drawer-narrow.png");
});

test("plain HTML consumes modal and drawer via standalone CSS and direct ESM", async ({
  page,
}) => {
  await page.goto(fixtureUrl("plain-html.html"));
  const modalTrigger = page.getByRole("button", { name: "Открыть Modal" });
  await modalTrigger.click();
  await expect(page.locator("#fixture-modal")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(modalTrigger).toBeFocused();
  await page.evaluate(() => window.__fixtureModalControllers[0].destroy());
  await modalTrigger.click();
  await expect(page.locator("#fixture-modal")).toBeHidden();

  const drawerTrigger = page.getByRole("button", { name: "Открыть Drawer" });
  await drawerTrigger.click();
  const drawer = page.locator("#fixture-drawer");
  await expect(drawer).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawerTrigger).toBeFocused();
  await page.evaluate(() => window.__fixtureDrawerControllers[0].destroy());
  await drawerTrigger.click();
  await expect(drawer).toBeHidden();
});
