export * from "../../../packages/vue/dist/index.js";
import { h } from "vue";
// A client-only field must not leak its model into SSR markup.
export const ShlzDatePicker = {
  props: ["modelValue"],
  render() {
    return h("div", String(this.modelValue));
  },
};
