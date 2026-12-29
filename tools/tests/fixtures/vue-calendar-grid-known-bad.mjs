// Deliberately discard the parent's expansion while retaining native content.
import { h } from "vue";
export const ShlzCalendarGrid = {
  render() {
    return h(
      "div",
      { class: "shlz-calendar-grid" },
      this.$slots.default({ isExpanded: () => false }),
    );
  },
};
