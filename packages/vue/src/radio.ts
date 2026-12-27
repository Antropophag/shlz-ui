import {
  defineComponent,
  h,
  mergeProps,
  ref,
  type InputHTMLAttributes,
  type VNodeProps,
} from "vue";

export type RadioProps = Omit<
  InputHTMLAttributes,
  | "type"
  | "checked"
  | "size"
  | "name"
  | "value"
  | "aria-label"
  | "aria-labelledby"
  | "aria-checked"
> & {
  label: string;
  name: string;
  value: string;
  modelValue: string | null;
  "onUpdate:modelValue"?: (value: string) => void;
};

export interface RadioHandle {
  readonly element: HTMLInputElement | null;
}

const nonblank = {
  type: String,
  required: true,
  validator: (value: string) => value.trim().length > 0,
} as const;

const RadioImplementation = defineComponent({
  name: "ShlzRadio",
  inheritAttrs: false,
  props: {
    label: nonblank,
    name: nonblank,
    value: { type: String, required: true },
    modelValue: { type: [String, null], required: true },
  },
  emits: { "update:modelValue": (value: string) => typeof value === "string" },
  setup(props, { attrs, emit, expose }) {
    const element = ref<HTMLInputElement | null>(null);
    expose({ element });
    const onChange = () => {
      if (element.value?.checked) emit("update:modelValue", props.value);
    };
    return () => {
      const { class: className, style, ...native } = attrs;
      return h("label", { class: ["shlz-choice", className], style }, [
        h(
          "input",
          mergeProps({ onChange }, native, {
            ref: element,
            class: "shlz-radio",
            type: "radio",
            name: props.name,
            value: props.value,
            checked: props.modelValue === props.value,
            "aria-label": undefined,
            "aria-labelledby": undefined,
            "aria-checked": undefined,
          }),
        ),
        h("span", props.label),
      ]);
    };
  },
});

export const ShlzRadio = RadioImplementation as unknown as new () => Omit<
  InstanceType<typeof RadioImplementation>,
  "$props"
> & { $props: RadioProps & VNodeProps } & RadioHandle;
