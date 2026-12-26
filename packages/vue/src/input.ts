import {
  defineComponent,
  h,
  mergeProps,
  ref,
  useId,
  type InputHTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";

export type InputProps = Omit<
  InputHTMLAttributes,
  "type" | "size" | "value" | "aria-label" | "aria-labelledby" | "aria-invalid"
> & {
  label: string;
  modelValue: string;
  error?: string;
  size?: "large" | "medium";
  type?: "text" | "email" | "password" | "search" | "tel" | "url";
  "onUpdate:modelValue"?: (value: string) => void;
};

export interface InputHandle {
  readonly element: HTMLInputElement | null;
}

// Browsers can send the final input either before or after compositionend.
function textEditing(update: (value: string) => void) {
  let composing = false;
  let committed: string | undefined;
  return {
    displayValue(model: string, input: HTMLInputElement | null) {
      // A parent replacement makes the same string a new edit, not an IME echo.
      if (model !== committed) committed = undefined;
      return composing && input ? input.value : model;
    },
    listeners: {
      onCompositionstart() {
        composing = true;
        committed = undefined;
      },
      onCompositionend(event: CompositionEvent) {
        if (!composing) return;
        composing = false;
        committed = (event.currentTarget as HTMLInputElement).value;
        update(committed);
      },
      onInput(event: InputEvent) {
        if (composing || event.isComposing) return;
        const value = (event.currentTarget as HTMLInputElement).value;
        const duplicate = value === committed;
        committed = undefined;
        if (!duplicate) update(value);
      },
    },
  };
}

const InputImplementation = defineComponent({
  name: "ShlzInput",
  inheritAttrs: false,
  props: {
    label: {
      type: String,
      required: true,
      validator: (value: string) => value.trim().length > 0,
    },
    modelValue: { type: String, required: true },
    error: String,
    size: { type: String as PropType<InputProps["size"]>, default: "large" },
    type: { type: String as PropType<InputProps["type"]>, default: "text" },
  },
  emits: { "update:modelValue": (value: string) => typeof value === "string" },
  setup(props, { attrs, emit, expose }) {
    const element = ref<HTMLInputElement | null>(null);
    expose({ element });
    const id = useId();
    const labelId = `${id}-label`;
    const errorId = `${id}-error`;
    const editing = textEditing((value) => emit("update:modelValue", value));
    return () => {
      const { class: className, style, ...native } = attrs;
      const error = props.error?.trim();
      const description = [native["aria-describedby"], error && errorId]
        .filter(Boolean)
        .join(" ");
      const input = h(
        "input",
        mergeProps(editing.listeners, native, {
          ref: element,
          class: "shlz-input",
          type: props.type,
          value: editing.displayValue(props.modelValue, element.value),
          "aria-label": undefined,
          "aria-labelledby": labelId,
          "aria-invalid": error ? "true" : undefined,
          "aria-describedby": description || undefined,
        }),
      );
      return h(
        "label",
        {
          class: [
            "shlz-field",
            props.size === "medium" && "shlz-field--medium",
            className,
          ],
          style,
        },
        [
          h("span", { class: "shlz-field__label", id: labelId }, props.label),
          h("span", { class: "shlz-field__control" }, [input]),
          error &&
            h("span", { class: "shlz-field__secondary" }, [
              h("span", { class: "shlz-field__message", id: errorId }, error),
            ]),
        ],
      );
    };
  },
});

export const ShlzInput = InputImplementation as unknown as new () => Omit<
  InstanceType<typeof InputImplementation>,
  "$props"
> & { $props: InputProps & VNodeProps } & InputHandle;
