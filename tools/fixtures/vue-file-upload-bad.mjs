import { h } from "vue";
// Regression: ignores disabled.
export const ShlzFileUpload = {
  inheritAttrs: false,
  render: () => h("input", { type: "file" }),
};
