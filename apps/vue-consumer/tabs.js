import { defineComponent, h, ref } from "vue";
import { ShlzTabs } from "@shlz/vue";

const initialItems = () => [
  { id: "summary", label: "Сводка" },
  { id: "delivery", label: "Доставка" },
  { id: "archive", label: "Архив", disabled: true },
  { id: "details/кириллица", label: "Подробные условия заказа" },
];

export const TabsConsumer = defineComponent({
  name: "TabsConsumer",
  setup(_, { expose }) {
    const items = ref(initialItems());
    const selected = ref("summary");
    const mounted = ref(true);
    const requests = [];
    const tabsHandle = ref(null);
    const accept = (id) => {
      requests.push(id);
      selected.value = id;
    };
    expose({
      configure: (next) => {
        if (next.items) items.value = next.items;
        if (next.modelValue !== undefined) selected.value = next.modelValue;
      },
      toggleMount: () => {
        mounted.value = !mounted.value;
      },
      read: () => ({
        selected: selected.value,
        requests: [...requests],
        mounted: mounted.value,
        rootConnected: tabsHandle.value?.element?.isConnected ?? false,
      }),
    });
    const fixture = (variant, selectedId, auditId) =>
      h(
        ShlzTabs,
        {
          items: initialItems(),
          modelValue: selectedId,
          ariaLabel: `${variant} tabs fixture`,
          variant,
          "data-component-audit-id": auditId,
        },
        {
          default: ({ item }) =>
            h(
              "p",
              `Панель ${variant}: ${item.label}. Длинное содержимое проверяет перенос без обещания политики переполнения.`,
            ),
        },
      );
    return () =>
      h("section", { id: "vue-tabs-consumer", "aria-label": "Tabs adapter" }, [
        mounted.value &&
          h(
            ShlzTabs,
            {
              ref: tabsHandle,
              id: "order-tabs",
              class: "consumer-tabs",
              items: items.value,
              modelValue: selected.value,
              ariaLabel: "Разделы заказа",
              "data-component-audit-id": "vue-tabs-order",
              "data-consumer-state": selected.value,
              onClick: () => {},
              "onUpdate:modelValue": accept,
            },
            {
              tab: ({ item, selected: active }) => [
                h("span", { "aria-hidden": "true" }, active ? "● " : "○ "),
                item.label,
              ],
              default: ({ item }) =>
                h("button", { type: "button" }, `Действие: ${item.label}`),
            },
          ),
        h(
          "button",
          { type: "button", onClick: () => (mounted.value = !mounted.value) },
          "Toggle tabs mount",
        ),
        h("div", { id: "vue-tabs-matrix" }, [
          fixture("underline", "summary", "vue-tabs-underline"),
          fixture("pill", "delivery", "vue-tabs-pill"),
          fixture("boxed", "details/кириллица", "vue-tabs-boxed-stress"),
        ]),
      ]);
  },
});
