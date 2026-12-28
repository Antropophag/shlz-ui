import { ShlzDrawer } from "@shlz/vue";
import { defineDialogExperience } from "./dialog-experience.js";

export const DrawerExperience = defineDialogExperience({
  name: "DrawerExperience",
  component: ShlzDrawer,
  prefix: "drawer",
});
