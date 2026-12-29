import { createSSRApp, h, reactive } from "vue";
import { ShlzPlannerSchedule } from "@shlz/vue";

export function createPlanner(inputs) {
  const state = reactive(inputs);
  const requests = [];
  const app = createSSRApp({
    render() {
      const current = state.events.find(
        (event) => event.id === state.selectedId,
      );
      return h("div", [
        h(ShlzPlannerSchedule, {
          "data-component-audit-id": "planner-schedule-vue-probe",
          ...state,
          onSelect: (id) => requests.push(id),
        }),
        h("output", current?.status ?? "None"),
      ]);
    },
  });
  return { state, requests, app };
}
