import { ShlzDatePicker } from "@shlz/vue";
import { createSSRApp, h, reactive } from "vue";

export function createPicker(mode) {
  const state = reactive({
    value: mode === "single" ? "2026-08-12" : null,
    accept: true,
    options: {},
  });
  const requests = [];
  const app = createSSRApp({
    render: () =>
      h(ShlzDatePicker, {
        id: "picker",
        "data-component-audit-id": "date-picker-calendar-vue-probe",
        label: "Start",
        endLabel: "End",
        calendarLabel: "Dates",
        visibleMonth: "2026-08",
        locale: "ru-RU",
        ...state.options,
        mode,
        modelValue: state.value,
        "onUpdate:modelValue": (value) => {
          requests.push(value);
          if (state.accept) state.value = value;
        },
      }),
  });
  return { app, state, requests };
}
