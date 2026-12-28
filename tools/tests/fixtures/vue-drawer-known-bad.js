import { DrawerController } from "@shlz/behaviors";
import { defineDialogComponent } from "../../../packages/vue/dist/internal/dialog-component.js";

export const ShlzDrawer = defineDialogComponent({
  name: "ShlzDrawerKnownBad",
  prefix: "drawer",
  // Reproduce a lost reopen after a parent declines a close request.
  Controller: class extends DrawerController {
    opened = false;
    open() {
      if (this.opened) return;
      this.opened = true;
      super.open();
    }
  },
});
