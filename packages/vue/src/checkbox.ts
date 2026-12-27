import {
  defineComponent,
  h,
  mergeProps,
  onMounted,
  onUpdated,
  ref,
  type InputHTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";

export type CheckboxProps = Omit<
  InputHTMLAttributes,
  | "type"
  | "checked"
  | "size"
  | "aria-label"
  | "aria-labelledby"
  | "aria-checked"
> & {
  label: string;
  modelValue: boolean;
  indeterminate?: boolean;
  size?: "large" | "medium";
  "onUpdate:modelValue"?: (value: boolean) => void;
};

export interface CheckboxHandle {
  readonly element: HTMLInputElement | null;
}

const CheckboxImplementation = defineComponent({
  name: "ShlzCheckbox",
  inheritAttrs: false,
  props: {
    label: {
      type: String,
      required: true,
      validator: (value: string) => value.trim().length > 0,
    },
    modelValue: { type: Boolean, required: true },
    indeterminate: { type: Boolean, default: false },
    size: {
      type: String as PropType<CheckboxProps["size"]>,
      default: "large",
    },
  },
  emits: {
    "update:modelValue": (value: boolean) => typeof value === "boolean",
  },
  setup(props, { attrs, emit, expose }) {
    const element = ref<HTMLInputElement | null>(null);
    expose({ element });
    const syncIndeterminate = () => {
      if (element.value)
        element.value.indeterminate = props.indeterminate ?? false;
    };
    onMounted(syncIndeterminate);
    onUpdated(syncIndeterminate);
    return () => {
      const { class: className, style, ...native } = attrs;
      const input = h(
        "input",
        mergeProps(
          {
            onChange: (event: Event) =>
              emit(
                "update:modelValue",
                (event.currentTarget as HTMLInputElement).checked,
              ),
          },
          native,
          {
            ref: element,
            class: [
              "shlz-checkbox",
              props.size === "medium" && "shlz-checkbox--sm",
            ],
            type: "checkbox",
            checked: props.modelValue,
            "aria-label": undefined,
            "aria-labelledby": undefined,
            "aria-checked": undefined,
          },
        ),
      );
      return h("label", { class: ["shlz-choice", className], style }, [
        input,
        props.label,
      ]);
    };
  },
});

export const ShlzCheckbox = CheckboxImplementation as unknown as new () => Omit<
  InstanceType<typeof CheckboxImplementation>,
  "$props"
> & { $props: CheckboxProps & VNodeProps } & CheckboxHandle;
