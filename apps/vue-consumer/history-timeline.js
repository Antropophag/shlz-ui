import { createCommentVNode, h, ref } from "vue";
import {
  ShlzHistoryTimeline,
  ShlzHistoryPeriod,
  ShlzHistoryEntry,
} from "@shlz/vue";
const chip = (part, text) =>
  h("span", { class: `shlz-history-timeline__${part}` }, text);
const change = (before, after) => () => [
  chip("old-value", before),
  chip("transition", "на"),
  chip("new-value", after),
];
export const DispatchHistory = {
  setup(_, { expose }) {
    const state = ref("ready"),
      expanded = ref(false),
      details = ref("Разгрузка у северных ворот."),
      periodId = "dispatch-today";
    expose({ state, details });
    function event(kind, time, action, slots) {
      return h(
        ShlzHistoryEntry,
        {
          key: kind,
          kind,
          periodId,
          actor: action ? "Диспетчер" : undefined,
          action,
          time,
          datetime: action ? `2026-08-30T${time}+03:00` : undefined,
        },
        slots,
      );
    }
    const status = () =>
      h(
        "p",
        { role: "status" },
        state.value === "loading" ? "Загрузка истории…" : "Нет событий",
      );
    const people = ["Анна", "Олег", "Ирина"];
    return () =>
      h(
        "section",
        { id: "dispatch-history", "aria-label": "Журнал доставки" },
        state.value === "ready"
          ? h(
              ShlzHistoryTimeline,
              {
                label: "История маршрута",
                "data-component-audit-id": "history-timeline-vue-dispatch",
              },
              () => [
                h(ShlzHistoryPeriod, {
                  key: periodId,
                  periodId,
                  label: "Сегодня",
                }),
                event("created", "Утром", undefined, {
                  default: () => "Маршрут создан",
                  quote: () => createCommentVNode("Нет комментария"),
                }),
                event("status", "09:00", "изменил статус", {
                  values: change("Новый", "В пути"),
                }),
                event("comment", "09:05", "оставил комментарий", {
                  quote: () => details.value,
                }),
                event("field", "09:10", "изменил ворота", {
                  values: change("№ 1", "№ 2"),
                }),
                event("tags", "09:15", "добавил теги", {
                  tags: () => [chip("tag", "Срочно"), chip("tag", "Доставка")],
                }),
                event("people", "09:20", "назначил троих сотрудников", {
                  people: () =>
                    people
                      .slice(0, expanded.value ? 3 : 1)
                      .map((name) => chip("person", name)),
                  actions: () =>
                    h(
                      "button",
                      {
                        type: "button",
                        "aria-expanded": expanded.value,
                        onClick: () => {
                          expanded.value = !expanded.value;
                        },
                      },
                      expanded.value ? "Скрыть сотрудников" : "Показать всех",
                    ),
                }),
                event("attachment", "09:25", "добавил файл", {
                  attachment: () => "Маршрут.pdf",
                }),
              ],
            )
          : status(),
      );
  },
};
