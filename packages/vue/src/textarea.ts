import {
  defineComponent,
  h,
  mergeProps,
  ref,
  useId,
  type PropType,
  type TextareaHTMLAttributes,
  type VNodeProps,
} from "vue";

export type TextareaProps = Omit<
  TextareaHTMLAttributes,
  "value" | "aria-label" | "aria-labelledby" | "aria-invalid"
> & {
  label: string;
  modelValue: string;
  error?: string;
  "onUpdate:modelValue"?: (value: string) => void;
};

export interface TextareaHandle {
  readonly element: HTMLTextAreaElement | null;
}

// Browsers can send the final input either before or after compositionend.
function multilineEditing(update: (value: string) => void) {
  let composing = false;
  let committed: string | undefined;
  return {
    displayValue(model: string, textarea: HTMLTextAreaElement | null) {
      // A parent replacement makes the same string a new edit, not an IME echo.
      if (model !== committed) committed = undefined;
      return composing && textarea ? textarea.value : model;
    },
    listeners: {
      onCompositionstart() {
        composing = true;
        committed = undefined;
      },
      onCompositionend(event: CompositionEvent) {
        if (!composing) return;
        composing = false;
        committed = (event.currentTarget as HTMLTextAreaElement).value;
        update(committed);
      },
      onInput(event: InputEvent) {
        if (composing || event.isComposing) return;
        const value = (event.currentTarget as HTMLTextAreaElement).value;
        const duplicate = value === committed;
        committed = undefined;
        if (!duplicate) update(value);
      },
    },
  };
}

const TextareaImplementation = defineComponent({
  name: "ShlzTextarea",
  inheritAttrs: false,
  props: {
    label: {
      type: String,
      required: true,
      validator: (value: string) => value.trim().length > 0,
    },
    modelValue: { type: String, required: true },
    error: String,
  },
  emits: { "update:modelValue": (value: string) => typeof value === "string" },
  setup(props, { attrs, emit, expose }) {
    const element = ref<HTMLTextAreaElement | null>(null);
    expose({ element });
    const id = useId();
    const labelId = `${id}-label`;
    const errorId = `${id}-error`;
    const editing = multilineEditing((value) =>
      emit("update:modelValue", value),
    );
    return () => {
      const { class: className, style, ...native } = attrs;
      const error = props.error?.trim();
      const description = [native["aria-describedby"], error && errorId]
        .filter(Boolean)
        .join(" ");
      const textarea = h(
        "textarea",
        mergeProps(editing.listeners, native, {
          ref: element,
          class: "shlz-textarea",
          value: editing.displayValue(props.modelValue, element.value),
          "aria-label": undefined,
          "aria-labelledby": labelId,
          "aria-invalid": error ? "true" : undefined,
          "aria-describedby": description || undefined,
        }),
      );
      return h(
        "label",
        { class: ["shlz-field", "shlz-field--textarea", className], style },
        [
          h("span", { class: "shlz-field__label", id: labelId }, props.label),
          h("span", { class: "shlz-field__control" }, [textarea]),
          error &&
            h("span", { class: "shlz-field__secondary" }, [
              h("span", { class: "shlz-field__message", id: errorId }, error),
            ]),
        ],
      );
    };
  },
});

export const ShlzTextarea = TextareaImplementation as unknown as new () => Omit<
  InstanceType<typeof TextareaImplementation>,
  "$props"
> & { $props: TextareaProps & VNodeProps } & TextareaHandle;
