import { defineComponent, h, nextTick, ref } from "vue";
import { ShlzSnackbar } from "@shlz/vue";
export const SendFeedback = defineComponent({
  props: {
    frame: { type: Number, required: true },
    spriteUrl: { type: String, required: true },
  },
  setup(props) {
    const open = ref(true),
      heading = ref(null),
      undone = ref(false);
    const events = ref([]);
    return () =>
      h("section", { id: "send-feedback" }, [
        h(
          "h2",
          { ref: heading, tabindex: -1 },
          undone.value ? "Отправка отменена" : "Письмо отправлено",
        ),
        h(ShlzSnackbar, {
          "data-component-audit-id": "vue-snackbar-send",
          open: open.value,
          spriteUrl: props.spriteUrl,
          title: undone.value ? "Черновик сохранён" : "Письмо отправлено",
          number: undone.value ? 0 : props.frame,
          actionLabel: undone.value ? undefined : "Отменить",
          closeLabel: "Закрыть уведомление",
          onAction: (event) => {
            events.value.push(`action:${event.type}`);
            undone.value = true;
            nextTick(() => heading.value.focus());
          },
          onClose: (event) => events.value.push(`close:${event.type}`),
          "onUpdate:open": (value) => {
            events.value.push(`open:${value}`);
            open.value = value;
            nextTick(() => heading.value.focus());
          },
        }),
        h(
          "p",
          { "data-feedback-events": events.value.join(",") },
          open.value ? "Уведомление открыто" : "Уведомление закрыто",
        ),
        h(ShlzSnackbar, {
          "data-component-audit-id": "vue-snackbar-stress",
          open: true,
          spriteUrl: props.spriteUrl,
          title: "ДлинноеНазвание".repeat(8),
          number: 1,
          actionLabel: "НедоступноеДействие".repeat(3),
          actionDisabled: true,
        }),
      ]);
  },
});
