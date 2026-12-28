import { ShlzDropdownMenu } from "@shlz/vue";
import { defineComponent, h, ref } from "vue";

const reports = Array.from({ length: 14 }, (_, index) => ({
  id: `report-${index}`,
  label:
    index === 0
      ? "Скачать подробный отчёт о работе за последний квартал"
      : `Отчёт ${index + 1}`,
}));

export const DropdownMenuConsumer = defineComponent({
  name: "DropdownMenuConsumer",
  setup(_, { expose }) {
    const archived = ref(false);
    const mounted = ref(true);
    const fixture = ref({
      label: "Команды",
      items: [
        { id: "open", label: "Открыть" },
        { id: "delete", label: "Удалить", disabled: true },
        { id: "copy", label: "Копировать", current: true },
      ],
    });
    const handle = ref(null);
    const commands = [];
    let submissions = 0;
    expose({
      configure: (props) => Object.assign(fixture.value, props),
      mount: (value) => {
        mounted.value = value;
      },
      read: () => ({ commands, submissions }),
      controls: () => handle.value,
    });
    return () =>
      h(
        "form",
        {
          id: "order-actions",
          onSubmit(event) {
            event.preventDefault();
            submissions++;
          },
        },
        [
          h(
            "p",
            { id: "order-state" },
            archived.value ? "В архиве" : "Активен",
          ),
          h(ShlzDropdownMenu, {
            label: "Заказ",
            "data-component-audit-id": "vue-dropdown-menu-order",
            items: archived.value
              ? [{ id: "restore", label: "Восстановить" }]
              : [{ id: "archive", label: "В архив" }],
            onCommand(id) {
              commands.push(id);
              archived.value = id === "archive";
            },
          }),
          h("div", [
            mounted.value &&
              h(
                ShlzDropdownMenu,
                {
                  ...fixture.value,
                  ref: handle,
                  "data-component-audit-id": "vue-dropdown-menu-reactive",
                  onCommand: (id) => commands.push(id),
                },
                { item: ({ item }) => h("span", item.label) },
              ),
          ]),
          h(ShlzDropdownMenu, {
            label: "Отчёты",
            items: reports,
            "data-component-audit-id": "vue-dropdown-menu-reports",
            onCommand: (id) => commands.push(id),
          }),
        ],
      );
  },
});
