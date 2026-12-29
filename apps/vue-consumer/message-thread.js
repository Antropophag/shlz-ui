import { createCommentVNode, h, ref } from "vue";
import { ShlzMessageThread, ShlzMessageItem } from "@shlz/vue";

export const DispatchThread = {
  setup(_, { expose }) {
    const state = ref("ready"),
      confirmed = ref(false),
      activations = ref(0),
      details = ref("Проверьте маршрут и время доставки.");
    expose({ state, details, activations });
    const incoming = {
      direction: "incoming",
      author: "Диспетчер",
      grouped: true,
    };
    return () =>
      h(
        "section",
        { id: "dispatch-thread", "aria-label": "Переписка по доставке" },
        [
          state.value === "ready"
            ? h(
                ShlzMessageThread,
                {
                  label: "Маршрут доставки",
                  "data-component-audit-id": "message-thread-vue-dispatch",
                },
                () => [
                  h(
                    ShlzMessageItem,
                    {
                      ...incoming,
                      key: "route",
                      time: "09:15",
                      datetime: "2026-08-30T09:15:00+03:00",
                    },
                    {
                      avatar: () =>
                        h("span", { class: "shlz-dispatch-initial" }, "Д"),
                      default: () => [
                        h("p", details.value),
                        h(
                          "button",
                          {
                            type: "button",
                            "aria-pressed": confirmed.value,
                            onClick: () => {
                              activations.value++;
                              confirmed.value = !confirmed.value;
                            },
                          },
                          "Подтвердить маршрут",
                        ),
                      ],
                      attachments: () =>
                        ["Маршрут.pdf", "График разгрузки.xlsx"].map((name) =>
                          h("span", { key: name }, name),
                        ),
                    },
                  ),
                  h(
                    ShlzMessageItem,
                    { ...incoming, key: "gate", time: "Сейчас" },
                    {
                      default: () => "Въезд через северные ворота.",
                      avatar: () => [],
                      attachments: () => createCommentVNode("v-if"),
                      meta: () => [],
                    },
                  ),
                  h(
                    ShlzMessageItem,
                    {
                      direction: "outgoing",
                      key: "reply",
                      author: "Водитель",
                      time: "09:18",
                      datetime: "2026-08-30T09:18+03:00",
                    },
                    {
                      default: () =>
                        confirmed.value
                          ? "Маршрут подтверждён."
                          : "Проверяю маршрут.",
                      meta: () => "Доставлено",
                    },
                  ),
                ],
              )
            : h(
                "p",
                { role: "status" },
                state.value === "loading"
                  ? "Загрузка сообщений…"
                  : "Нет сообщений",
              ),
        ],
      );
  },
};
