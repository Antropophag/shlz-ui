import { h, ref } from "vue";
import { ShlzRichTextToolbar } from "@shlz/vue";

export const DispatchNote = {
  setup() {
    const urgent = ref(false);
    return () =>
      h("section", { id: "dispatch-note" }, [
        h(ShlzRichTextToolbar, {
          "data-component-audit-id": "rich-text-toolbar-vue-dispatch",
          label: "Оформление уведомления",
          spriteUrl: "/packages/icons/dist/sprite.svg",
          groups: [
            {
              id: "emphasis",
              label: "Стиль текста",
              commands: [
                {
                  id: "urgent",
                  icon: "bold-type",
                  label: "Выделить важное",
                  pressed: urgent.value,
                },
                {
                  id: "italic",
                  icon: "italic",
                  label: "Курсив",
                  disabled: true,
                },
              ],
            },
            {
              id: "reset",
              label: "Очистка",
              commands: [
                {
                  id: "clear",
                  icon: "close-remove",
                  label: "Сбросить выделение",
                },
              ],
            },
          ],
          onCommand(id) {
            if (id === "urgent") urgent.value = !urgent.value;
            if (id === "clear") urgent.value = false;
          },
        }),
        h("p", { style: { lineHeight: "normal", overflowWrap: "anywhere" } }, [
          h(
            urgent.value ? "strong" : "span",
            "Проверьте время доставки перед отправкой",
          ),
        ]),
      ]);
  },
};
