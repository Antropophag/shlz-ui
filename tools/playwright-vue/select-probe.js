import { SelectController } from "@shlz/behaviors/select";
import {
  createApp,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  reactive,
  ref,
} from "vue";

// Only the DOM needed by SelectController; this is not a field implementation.
const Probe = {
  props: ["modelValue", "options"],
  emits: ["update:modelValue"],
  setup(props, { emit }) {
    const root = ref(null);
    let controller;
    function reconcile() {
      const present = props.options.some(
        ({ value }) => value === props.modelValue,
      );
      controller?.setValue(present ? props.modelValue : "");
    }
    onMounted(() => {
      controller = new SelectController(root.value);
      reconcile();
    });
    onUpdated(reconcile);
    onBeforeUnmount(() => {
      controller.destroy();
      controller = null;
    });

    return () =>
      h("div", { ref: root }, [
        h("span", { id: "label" }, "Type"),
        h(
          "button",
          {
            "aria-haspopup": "listbox",
            "aria-controls": "choices",
            "aria-labelledby": "label current",
          },
          h("span", { id: "current", "data-shlz-select-value": "" }),
        ),
        h(
          "div",
          { id: "choices", role: "listbox", "aria-labelledby": "label" },
          props.options.map(({ value, label }) =>
            h(
              "button",
              {
                key: value,
                role: "option",
                "data-value": value,
                tabindex: -1,
              },
              label,
            ),
          ),
        ),
        h("input", {
          type: "hidden",
          onChange(event) {
            emit("update:modelValue", event.target.value);
            // A refusal leaves props unchanged, so onUpdated alone is insufficient.
            nextTick(reconcile);
          },
        }),
      ]);
  },
};

export function mountProbe(modelValue, options) {
  const state = reactive({ modelValue, options, accept: true });
  const events = [];
  const app = createApp({
    render: () =>
      h(Probe, {
        modelValue: state.modelValue,
        options: state.options,
        "onUpdate:modelValue": (value) => {
          events.push(["update:modelValue", value]);
          if (state.accept) state.modelValue = value;
        },
      }),
  });
  const host = document.createElement("main");
  document.body.append(host);
  for (const type of ["input", "change"]) {
    host.addEventListener(type, (event) => {
      events.push([event.type, event.target.type, event.target.value]);
    });
  }
  app.mount(host);
  return {
    state,
    events,
    unmount: () => app.unmount(),
  };
}
