import { test, expect } from "@playwright/test";
import { registerDialogScenarios } from "./dialog-scenarios.js";

const verifyNarrowModal = await registerDialogScenarios({
  kind: "modal",
  idPrefix: "",
  serverKey: "serverModals",
  query: "openModal",
  reviewSelector: "dialog.order-review",
  async geometry(dialog, surface) {
    await expect(surface).toHaveCSS("box-shadow", /0\.08.*30px.*0\.05.*3px/);
    await expect(surface).toHaveCSS("width", "572px");
    await expect(surface).toHaveCSS("border-radius", "16px");
    await expect(dialog.locator("header")).toHaveCSS("height", "56px");
    await expect(dialog.locator("footer")).toHaveCSS("height", "60px");
  },
  async narrow(dialog, header, footer) {
    await expect(dialog).toHaveCSS("width", "304px");
    expect(header.y).toBeGreaterThanOrEqual(8);
    expect(footer.y + footer.height).toBeLessThanOrEqual(472);
  },
});

test(
  "320px Modal retains its inset while long content scrolls between fixed regions",
  verifyNarrowModal,
);
