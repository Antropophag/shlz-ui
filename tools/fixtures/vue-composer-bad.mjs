import { h } from "vue";
export const ShlzComposer = {
  props: ["modelValue"],
  setup(props) {
    return () => h("textarea", { value: props.modelValue });
  },
};
