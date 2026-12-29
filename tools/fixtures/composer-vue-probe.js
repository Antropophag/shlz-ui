import { createSSRApp, h, reactive } from "vue";
import { ShlzComposer } from "@shlz/vue";

export function createDraft() {
  const draft = reactive({
    id: "draft",
    label: "Comment",
    help: "Plain text",
    modelValue: "\n\n<draft> & text",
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
            ShlzComposer,
            {
              ...draft,
              "data-component-audit-id": "composer-vue-probe",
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
