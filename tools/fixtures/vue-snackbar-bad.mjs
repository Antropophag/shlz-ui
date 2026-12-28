import { h } from "vue";
// Deliberate regression: zero is treated as a timeout.
export const ShlzSnackbar = ({ open, number }) =>
  open && number !== 0 ? h("div", "Visible") : null;
