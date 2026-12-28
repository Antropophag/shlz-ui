import { ShlzModal } from "@shlz/vue";
import { defineDialogExperience } from "./dialog-experience.js";

export const ModalExperience = defineDialogExperience({
  name: "ModalExperience",
  component: ShlzModal,
  prefix: "modal",
});
