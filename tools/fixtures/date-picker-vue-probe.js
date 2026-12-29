import { DatePickerController } from "@shlz/behaviors/date-picker";
import {
  createSSRApp,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  watch,
} from "vue";

// Fixed options for the contract probe, not a component export.
const picker = {
  props: ["mode", "modelValue"],
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    const root = ref(null);
    let controller, committed;
    function install() {
      controller?.destroy();
      committed = props.modelValue;
      controller = new DatePickerController(root.value, {
        mode: props.mode,
        value: committed,
        label: "Start",
        endLabel: "End",
        calendarLabel: "Dates",
        visibleMonth: "2026-08",
        locale: "ru-RU",
      });
    }
    function reconcile() {
      const value = props.modelValue;
      if (!root.value || committed === value) return;
      if (
        props.mode === "range" &&
        value &&
        committed &&
        value.start === committed.start &&
        value.end === committed.end
      )
        return;
      install();
    }
    async function request(event) {
      if (event.target !== root.value) return;
      committed = event.detail.value;
      emit(
        "update:modelValue",
        props.mode === "range" && committed ? { ...committed } : committed,
      );
      // Refusal doesn't trigger a prop watcher.
      await nextTick();
      reconcile();
    }
    onMounted(() => {
      install();
      root.value.addEventListener("shlz:date-picker-change", request);
    });
    watch(() => props.modelValue, reconcile);
    onBeforeUnmount(() => {
      root.value.removeEventListener("shlz:date-picker-change", request);
      controller.destroy();
    });
    return () =>
      h("div", {
        id: "picker",
        ref: root,
        "data-component-audit-id": "date-picker-calendar-vue-probe",
      });
  },
};

export function createPicker(mode) {
  const state = reactive({
    value: mode === "single" ? "2026-08-12" : null,
    accept: true,
  });
  const requests = [];
  const app = createSSRApp({
    render: () =>
      h(picker, {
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
