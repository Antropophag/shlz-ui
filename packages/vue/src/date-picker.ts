import {
  DatePickerController,
  type DatePickerChangeDetail,
  type DatePickerControllerOptions,
} from "@shlz/behaviors/date-picker";
import {
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
  type VNodeProps,
} from "vue";

type Model = DatePickerChangeDetail["value"];
type Controlled<T extends DatePickerControllerOptions> =
  T extends DatePickerControllerOptions
    ? Omit<T, "value"> & {
        id: string;
        modelValue: Exclude<T["value"], undefined>;
        "onUpdate:modelValue"?: (value: Exclude<T["value"], undefined>) => void;
        [key: `data-${string}`]: unknown;
      }
    : never;
export type DatePickerProps = Controlled<DatePickerControllerOptions>;

function snapshot(value: Model) {
  return value && typeof value === "object" ? { ...value } : value;
}
function equal(a: Model, b: Model) {
  return (
    a === b ||
    (a !== null &&
      b !== null &&
      typeof a === "object" &&
      typeof b === "object" &&
      a.start === b.start &&
      a.end === b.end)
  );
}

const DatePicker = defineComponent({
  name: "ShlzDatePicker",
  inheritAttrs: false,
  props: {
    id: { type: String, required: true },
    mode: { type: String as PropType<"single" | "range">, required: true },
    modelValue: {
      type: [String, Object, null] as PropType<Model>,
      required: true,
    },
    label: { type: String, required: true },
    calendarLabel: { type: String, required: true },
    endLabel: String,
    name: String,
    startName: String,
    endName: String,
    locale: String,
    size: String as PropType<"large" | "medium">,
    visibleMonth: String,
    monthCount: Number as PropType<1 | 2>,
    disabled: Boolean,
    readOnly: Boolean,
    required: Boolean,
    min: String,
    max: String,
    isDateDisabled: Function as PropType<(date: string) => boolean>,
  },
  emits: ["update:modelValue"],
  setup(props, { emit, attrs }) {
    const host = ref<HTMLElement | null>(null);
    let picker: DatePickerController | undefined;
    let committed: Model = null;
    const options = Object.keys(props)
      .filter((key) => key !== "modelValue")
      .map((key) => () => props[key as keyof typeof props]);
    function install() {
      const root = host.value;
      if (!root) return;
      const active = root.ownerDocument.activeElement;
      const inside = !!active && root.contains(active);
      const end = active === picker?.endField?.input;
      const field = active === picker?.field.input;
      picker?.destroy();
      root.classList.remove(
        "shlz-date-picker--range",
        "shlz-date-picker--single",
        "shlz-date-picker--disabled",
      );
      committed = snapshot(props.modelValue);
      const { min, max, isDateDisabled, ...settings } = props;
      picker = new DatePickerController(root, {
        ...settings,
        value: committed,
      } as DatePickerControllerOptions);
      // New constraints may exclude the current parent value; never silently clear it.
      picker.setConstraints({ min, max, isDateDisabled });
      picker.setDisabled(props.disabled);
      if (inside && !props.disabled) {
        const target = end
          ? picker.endField?.input
          : field || props.readOnly
            ? picker.field.input
            : picker.field.trigger;
        (target ?? picker.field.input).focus({ preventScroll: true });
      }
    }
    function reconcile() {
      if (picker && !equal(committed, props.modelValue)) install();
    }
    function request(event: Event) {
      if (event.target !== host.value) return;
      committed = snapshot(
        (event as CustomEvent<DatePickerChangeDetail>).detail.value,
      );
      emit("update:modelValue", snapshot(committed));
      void nextTick(reconcile);
    }
    function reset() {
      // Native reset restores the controller's installation value, not necessarily the parent model.
      queueMicrotask(() => {
        if (picker) install();
      });
    }
    onMounted(() => {
      install();
      host.value!.addEventListener("shlz:date-picker-change", request);
      picker!.field.input.form?.addEventListener("reset", reset);
    });
    watch(options, install, { flush: "post" });
    watch(() => props.modelValue, reconcile, { deep: true, flush: "post" });
    onBeforeUnmount(() => {
      host.value?.removeEventListener("shlz:date-picker-change", request);
      picker?.field.input.form?.removeEventListener("reset", reset);
      picker?.destroy();
      picker = undefined;
    });
    return () => {
      if (!props.id.trim())
        throw new TypeError("ShlzDatePicker requires an explicit id");
      return h("div", {
        id: props.id,
        ref: host,
        ...Object.fromEntries(
          Object.entries(attrs).filter(([key]) => key.startsWith("data-")),
        ),
      });
    };
  },
});
export const ShlzDatePicker = DatePicker as unknown as new () => Omit<
  InstanceType<typeof DatePicker>,
  "$props"
> & { $props: DatePickerProps & VNodeProps };
