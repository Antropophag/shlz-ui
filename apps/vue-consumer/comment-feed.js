import { h, ref, nextTick } from "vue";
import { ShlzCommentFeed, ShlzCommentItem, ShlzTextarea } from "@shlz/vue";
const part = (name) => ({ class: `shlz-comment-feed__${name}` });
function action(label, onClick, extra = {}) {
  return h(
    "button",
    { type: "button", ...part("context-action"), onClick, ...extra },
    label,
  );
}
function file(name) {
  return h(
    "div",
    part("file"),
    h("div", part("file-content"), h("span", part("file-primary"), name)),
  );
}
export const TicketDiscussion = {
  setup(_, { expose }) {
    const replies = ref([]),
      editing = ref(false);
    const draft = ref(""),
      editor = ref(null),
      note = ref("Проверяю документы."),
      deleted = ref(false),
      message = ref(""),
      state = ref("ready");
    const requestDate = ref("2026-08-30");
    expose({ state, requestDate });
    function compose(value) {
      draft.value = value;
      nextTick(() => editor.value.element.focus());
    }
    function remove() {
      editing.value = false;
      deleted.value = true;
      message.value = "Комментарий удалён";
      compose("");
    }
    function restore() {
      deleted.value = false;
      message.value = "Комментарий восстановлен";
      compose("");
    }
    function save(event) {
      event.preventDefault();
      if (!draft.value.trim()) return;
      if (editing.value) {
        note.value = draft.value.trim();
        message.value = "Комментарий обновлён";
      } else {
        replies.value.push(draft.value.trim());
        message.value = "Комментарий добавлен";
      }
      editing.value = false;
      compose("");
    }
    function comments() {
      return [
        h(
          ShlzCommentItem,
          {
            key: "request",
            author: "Анна Петрова",
            time: "Вчера",
            datetime: requestDate.value,
          },
          {
            avatar: () => "АП",
            default: () => [
              h("span", part("mention"), "@Иван"),
              " Проверьте вложения.",
            ],
            attachments: () => [
              file("Акт.pdf"),
              file("Согласование_технического_задания_на_ремонт.pdf"),
            ],
            summary: () => "2 файла · 3 МБ",
            actions: () =>
              action("Ответить", () => {
                editing.value = false;
                compose("@Анна ");
              }),
          },
        ),
        !deleted.value &&
          h(
            ShlzCommentItem,
            { key: "note", author: "Иван", time: "Сегодня", emphasis: true },
            {
              default: () => note.value,
              actions: () => [
                action("Изменить", () => {
                  editing.value = true;
                  compose(note.value);
                }),
                action("Удалить", remove),
              ],
            },
          ),
        ...replies.value.map((body, index) =>
          h(
            ShlzCommentItem,
            { key: index, author: "Иван", time: "Сейчас" },
            () => body,
          ),
        ),
      ];
    }
    function form() {
      return h("form", { ...part("composer"), onSubmit: save }, [
        h("span", { ...part("avatar"), "aria-hidden": "true" }, "И"),
        h("div", part("composer-frame"), [
          h(ShlzTextarea, {
            ref: editor,
            "data-component-audit-id": "vue-textarea-ticket",
            label: "Мой комментарий",
            modelValue: draft.value,
            "onUpdate:modelValue": (value) => (draft.value = value),
          }),
          draft.value.endsWith("@") &&
            h(
              "div",
              part("suggestions"),
              ["Анна", "Олег"].map((name) =>
                action(name, () => compose(draft.value + name + " ")),
              ),
            ),
          action("Сохранить", undefined, {
            type: "submit",
            disabled: !draft.value.trim(),
          }),
        ]),
      ]);
    }
    return () =>
      h(
        "section",
        { id: "ticket-comments", "aria-label": "Обсуждение заявки" },
        state.value === "ready"
          ? [
              h(
                ShlzCommentFeed,
                {
                  label: "Комментарии заявки",
                  "data-component-audit-id": "comment-feed-vue-ticket",
                },
                comments,
              ),
              h("div", { role: "status" }, message.value),
              deleted.value && action("Восстановить", restore),
              form(),
            ]
          : [
              h(
                "div",
                { role: "status" },
                {
                  empty: "Нет комментариев",
                  loading: "Загрузка",
                  error: "Ошибка загрузки",
                }[state.value],
              ),
            ],
      );
  },
};
