import { createSSRApp, h, reactive } from "vue";
import { controlledTextEditing } from "../../packages/vue/src/text-editing.ts";

// Test-only projection of the contract, not a package component.
const Probe = {
  props: ["draft"],
  emits: ["update:modelValue"],
  setup(props, { slots, emit }) {
    let editor;
    const editing = controlledTextEditing((value) => {
      if (!props.draft.disabled && !props.draft.readonly)
        emit("update:modelValue", value);
    });
    return () => {
      const { id, label, help, modelValue, disabled, readonly, invalid } =
        props.draft;
      const flags = { disabled, readonly, invalid };
      const region = (name) =>
        slots[name] &&
        h("div", { class: `shlz-composer__${name}` }, slots[name](flags));
      return h(
        "section",
        {
          class: "shlz-composer",
          "data-component-audit-id": "composer-vue-probe",
          "data-disabled": disabled || undefined,
          "data-readonly": readonly || undefined,
          "aria-invalid": invalid || undefined,
        },
        [
          h("label", { class: "shlz-composer__label", for: id }, label),
          help &&
            h("p", { class: "shlz-composer__help", id: `${id}-help` }, help),
          h("div", { class: "shlz-composer__frame" }, [
            slots.toolbar?.(flags),
            h("textarea", {
              ...editing.listeners,
              ref: (node) => {
                editor = node;
              },
              class: "shlz-composer__editor",
              id,
              disabled,
              readonly,
              "aria-invalid": invalid || undefined,
              "aria-describedby": help ? `${id}-help` : undefined,
              value: editing.displayValue(modelValue, editor),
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
};

export function createDraft() {
  const draft = reactive({
    id: "draft",
    label: "Comment",
    help: "Plain text",
    modelValue: "<draft> & text",
    disabled: false,
    readonly: false,
    invalid: false,
    visible: true,
  });
  const edits = [],
    sent = [];
  const app = createSSRApp({
    render() {
      return draft.visible
        ? h(
            Probe,
            {
              draft,
              "onUpdate:modelValue": (value) => {
                edits.push(value);
                draft.modelValue = value;
              },
            },
            {
              toolbar: () =>
                h("div", { role: "toolbar", "aria-label": "Formatting" }, [
                  h("button", { type: "button", disabled: true }, "Bold"),
                ]),
              attachments: () => h("span", "Plan.pdf"),
              status: ({ invalid }) => (invalid ? "Invalid" : "Ready"),
              actions: ({ disabled, readonly }) =>
                h(
                  "button",
                  {
                    type: "button",
                    disabled: disabled || readonly,
                    onClick: () => sent.push(draft.modelValue),
                  },
                  "Send",
                ),
            },
          )
        : null;
    },
  });
  return { app, draft, edits, sent };
}
