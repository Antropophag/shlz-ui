import { defineComponent, h, nextTick, ref } from "vue";
import { ShlzNotification } from "@shlz/vue";

export const SaveFeedback = defineComponent({
  props: { spriteUrl: { type: String, required: true } },
  setup(props) {
    const saved = ref(false);
    const visible = ref(true);
    const heading = ref(null);
    const attempts = ref(0);
    return () =>
      h("section", { id: "save-feedback" }, [
        h(
          "h2",
          { ref: heading, tabindex: -1 },
          `Сохранение профиля · ${attempts.value}`,
        ),
        visible.value
          ? h(ShlzNotification, {
              "data-component-audit-id": "vue-notification-save",
              spriteUrl: props.spriteUrl,
              title: saved.value ? "Профиль сохранён" : "Ошибка записи",
              paint: saved.value ? "default" : "danger",
              announcement: saved.value ? "status" : "alert",
              checkmark: saved.value,
              actionLabel: saved.value ? undefined : "Повторить",
              closeLabel: "Закрыть сообщение",
              onAction: () => {
                attempts.value++;
                saved.value = true;
              },
              onClose: async () => {
                visible.value = false;
                await nextTick();
                heading.value.focus();
              },
            })
          : null,
        h(ShlzNotification, {
          "data-component-audit-id": "vue-notification-stress",
          spriteUrl: props.spriteUrl,
          title: "Черновик",
          message: "ДлинноеОписание".repeat(8),
          paint: "light",
          actionLabel: "НедоступноеДействие".repeat(3),
          actionDisabled: true,
        }),
      ]);
  },
});
