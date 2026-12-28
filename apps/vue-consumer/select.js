import { ShlzSelect } from "@shlz/vue";
import { defineComponent, h, ref } from "vue";

const initialOptions = [
  { value: "", label: "Выберите статус" },
  { value: "new", label: "Новая" },
  { value: "work", label: "В работе" },
  {
    value: "waiting",
    label: "Ожидает подробного ответа от ответственного подразделения",
  },
  { value: "closed", label: "Закрыта", disabled: true },
];

export const SelectConsumer = defineComponent({
  name: "SelectConsumer",
  setup(_, { expose }) {
    const status = ref("new");
    const accepted = ref(true);
    const mounted = ref(true);
    const options = ref(initialOptions);
    const handle = ref(null);
    const requests = [];
    expose({
      configure(next) {
        if ("status" in next) status.value = next.status;
        if ("accepted" in next) accepted.value = next.accepted;
        if ("options" in next) options.value = next.options;
        if ("mounted" in next) mounted.value = next.mounted;
      },
      read: () => ({ status: status.value, requests: [...requests] }),
      controls: () => handle.value,
    });
    return () =>
      h("section", { "aria-labelledby": "vue-select-heading" }, [
        h("h2", { id: "vue-select-heading" }, "Фильтр заявок"),
        h(
          "form",
          {
            id: "vue-select-form",
            onReset(event) {
              event.preventDefault();
              status.value = "new";
            },
          },
          [
            mounted.value &&
              h(ShlzSelect, {
                ref: handle,
                label: "Статус",
                name: "status",
                modelValue: status.value,
                options: options.value,
                "data-component-audit-id": "vue-select-status",
                "data-consumer-marker": "allowed",
                class: "consumer-select",
                style: { maxWidth: "360px" },
                id: "blocked-select-id",
                role: "application",
                tabindex: 0,
                "aria-label": "Blocked override",
                onClick: () => requests.push("blocked-click"),
                "onUpdate:modelValue": (value) => {
                  requests.push(value);
                  if (accepted.value) status.value = value;
                },
              }),
            h("button", { type: "reset" }, "Сбросить"),
          ],
        ),
        h(ShlzSelect, {
          label: "Ответственный отдел",
          modelValue: "waiting",
          options: initialOptions,
          size: "medium",
          "data-component-audit-id": "vue-select-stress",
        }),
        h(ShlzSelect, {
          label: "Недоступный фильтр",
          modelValue: "",
          options: initialOptions,
          disabled: true,
          error: "Фильтр недоступен",
          "data-component-audit-id": "vue-select-disabled",
        }),
      ]);
  },
});
