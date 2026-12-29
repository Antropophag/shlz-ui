import {
  defineComponent,
  h,
  ref,
  inject,
  ssrContextKey,
  type SlotsType,
  type VNodeChild,
} from "vue";
import { controlledTextEditing } from "./text-editing.js";
export interface ComposerState {
  disabled: boolean;
  readonly: boolean;
  invalid: boolean;
}
type Region = (state: ComposerState) => VNodeChild;
export const ShlzComposer = defineComponent({
  name: "ShlzComposer",
  inheritAttrs: false,
  props: {
    id: {
      type: String,
      required: true,
      validator: (id: string) => /^\S+$/.test(id),
    },
    label: {
      type: String,
      required: true,
      validator: (label: string) => !!label.trim(),
    },
    modelValue: { type: String, required: true },
    help: String,
    disabled: Boolean,
    readonly: Boolean,
    invalid: Boolean,
  },
  slots: Object as SlotsType<{
    toolbar?: Region;
    attachments?: Region;
    status?: Region;
    actions?: Region;
  }>,
  emits: { "update:modelValue": (value: string) => typeof value === "string" },
  setup(props, { slots, emit, attrs }) {
    const server = inject(ssrContextKey, null) !== null;
    const editor = ref<HTMLTextAreaElement | null>(null);
    const editing = controlledTextEditing<HTMLTextAreaElement>((value) => {
      if (!props.disabled && !props.readonly) emit("update:modelValue", value);
    });
    return () => {
      const { id, label, help, modelValue, disabled, readonly, invalid } =
        props;
      const flags = { disabled, readonly, invalid };
      const region = (name: "attachments" | "status" | "actions") =>
        slots[name] &&
        h("div", { class: `shlz-composer__${name}` }, [slots[name](flags)]);
      return h(
        "section",
        {
          class: "shlz-composer",
          "data-component-audit-id": attrs["data-component-audit-id"],
          "data-disabled": disabled || undefined,
          "data-readonly": readonly || undefined,
          "aria-invalid": invalid || undefined,
        },
        [
          h("label", { class: "shlz-composer__label", for: id }, label),
          !!help &&
            h("p", { class: "shlz-composer__help", id: `${id}-help` }, help),
          h("div", { class: "shlz-composer__frame" }, [
            slots.toolbar?.(flags),
            h("textarea", {
              ...editing.listeners,
              ref: editor,
              class: "shlz-composer__editor",
              id,
              disabled,
              readonly,
              "aria-invalid": invalid || undefined,
              "aria-describedby": help ? `${id}-help` : undefined,
              // HTML parsing consumes the first LF immediately after <textarea>.
              value:
                server && modelValue.startsWith("\n")
                  ? `\n${modelValue}`
                  : editing.displayValue(modelValue, editor.value),
            }),
          ]),
          region("attachments"),
          (slots.status || slots.actions) &&
            h("footer", { class: "shlz-composer__footer" }, [
              region("status"),
              region("actions"),
            ]),
        ],
      );
    };
  },
});

export type ComposerProps = InstanceType<typeof ShlzComposer>["$props"];
