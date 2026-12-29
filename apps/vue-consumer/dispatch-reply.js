import { h, ref } from "vue";
import { ShlzComposer, ShlzButton } from "@shlz/vue";
export const DispatchReply = {
  setup() {
    const reply = ref(""),
      sent = ref("");
    return () =>
      h(
        ShlzComposer,
        {
          id: "route-reply",
          label: "Ответ диспетчеру",
          "data-component-audit-id": "composer-vue-dispatch",
          modelValue: reply.value,
          "onUpdate:modelValue": (value) => (reply.value = value),
        },
        {
          status: () =>
            h(
              "span",
              { role: "status", style: { lineHeight: "normal" } },
              sent.value && `Отправлено: ${sent.value}`,
            ),
          actions: ({ disabled, readonly }) =>
            h(
              ShlzButton,
              {
                "data-component-audit-id": "button-vue-dispatch-reply",
                disabled: disabled || readonly || !reply.value.trim(),
                onClick: () => {
                  sent.value = reply.value;
                  reply.value = "";
                },
              },
              () => "Ответить",
            ),
        },
      );
  },
};
