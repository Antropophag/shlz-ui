import {
  defineComponent,
  h,
  mergeProps,
  ref,
  type InputHTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";

export type SwitchProps = Omit<
  InputHTMLAttributes,
  | "type"
  | "role"
  | "checked"
  | "indeterminate"
  | "size"
  | "aria-label"
  | "aria-labelledby"
  | "aria-checked"
> & {
  label: string;
  modelValue: boolean;
  size?: "medium" | "small";
  "onUpdate:modelValue"?: (enabled: boolean) => void;
};

export interface SwitchHandle {
  readonly element: HTMLInputElement | null;
}

const SwitchImplementation = defineComponent({
  name: "ShlzSwitch",
  inheritAttrs: false,
  props: {
    label: {
      type: String,
      required: true,
      validator: (value: string) => value.trim().length > 0,
    },
    modelValue: { type: Boolean, required: true },
    size: { type: String as PropType<SwitchProps["size"]>, default: "medium" },
  },
  emits: {
    "update:modelValue": (enabled: boolean) => typeof enabled === "boolean",
  },
  setup(props, { attrs, emit, expose }) {
    const element = ref<HTMLInputElement | null>(null);
    expose({ element });
    const onChange = () => {
      if (element.value) emit("update:modelValue", element.value.checked);
    };
    return () => {
      const { class: className, style, ...native } = attrs;
      return h("label", { class: ["shlz-switch", className], style }, [
        h(
          "input",
          mergeProps({ onChange }, native, {
            ref: element,
            class: [
              "shlz-switch__input",
              props.size === "small" && "shlz-switch__input--sm",
            ],
            type: "checkbox",
            role: "switch",
            checked: props.modelValue,
            indeterminate: undefined,
            "aria-checked": undefined,
            "aria-label": undefined,
            "aria-labelledby": undefined,
          }),
        ),
        h("span", props.label),
      ]);
    };
  },
});

export const ShlzSwitch = SwitchImplementation as unknown as new () => Omit<
  InstanceType<typeof SwitchImplementation>,
  "$props"
> & { $props: SwitchProps & VNodeProps } & SwitchHandle;
