import { h } from "vue";
import { ShlzPlannerSchedule as Schedule } from "@shlz/vue";
// Regression: automatically selects the first visible assignment.
export const ShlzPlannerSchedule = (props) =>
  h(Schedule, { ...props, selectedId: props.events[0].id });
