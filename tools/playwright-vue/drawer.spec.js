import { test, expect } from "@playwright/test";
import { registerDialogScenarios } from "./dialog-scenarios.js";

const verifyNarrowDrawer = await registerDialogScenarios({
  kind: "drawer",
  idPrefix: "drawer-",
  serverKey: "serverDrawers",
  query: "openDrawer",
  reviewSelector: "dialog.drawer-order-review",
  async geometry(dialog, surface) {
    const bounds = await surface.boundingBox();
    const viewport = dialog.page().viewportSize();
    expect(bounds).toMatchObject({
      x: viewport.width - 420,
      y: 0,
      width: 420,
      height: viewport.height,
    });
    await expect(surface).toHaveCSS("border-radius", "16px 0px 0px 16px");
    await expect(dialog.locator("footer")).toHaveCSS("height", "72px");
    await expect(dialog.locator("header")).toHaveCSS("height", "64px");
  },
  async narrow(dialog, header, footer) {
    expect(await dialog.boundingBox()).toEqual({
      x: 0,
      y: 0,
      width: 320,
      height: 480,
    });
    expect(header.y).toBe(0);
    expect(footer.y + footer.height).toBeLessThanOrEqual(480);
  },
});

test(
  "320px Drawer fills the viewport while long content scrolls between fixed regions",
  verifyNarrowDrawer,
);
