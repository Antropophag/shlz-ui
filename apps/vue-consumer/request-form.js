import { ShlzButton, ShlzInput, ShlzSelect } from "@shlz/vue";
import { defineComponent, h, ref } from "vue";

const initialDestinations = [
  { value: "service", label: "Сервис" },
  { value: "sales", label: "Отдел продаж" },
  { value: "", label: "Без назначения" },
];
const regionalDestinations = [
  {
    value: "regional",
    label: "Региональный центр сопровождения корпоративных клиентов",
  },
  { value: "sales", label: "Отдел продаж" },
  { value: "", label: "Без назначения" },
];

export const RequestForm = defineComponent({
  name: "RequestForm",
  setup() {
    const subject = ref("");
    const destinations = ref(initialDestinations);
    const destination = ref(initialDestinations[0].value);
    const routed = ref(true);
    const result = ref("");
    function replaceDestinations(options) {
      destinations.value = options;
      destination.value = options[0].value;
    }
    function onReset(event) {
      event.preventDefault();
      subject.value = "";
      routed.value = true;
      replaceDestinations(initialDestinations);
      result.value = "";
    }
    function onSubmit(event) {
      event.preventDefault();
      const data = new globalThis.FormData(event.currentTarget);
      const recipient = destinations.value.find(
        (option) => option.value === data.get("destination"),
      );
      result.value = [data.get("subject"), recipient?.label]
        .filter(Boolean)
        .join(" — ");
    }
    return () =>
      h(
        "form",
        {
          id: "request-form",
          "aria-labelledby": "request-heading",
          onReset,
          onSubmit,
          style: { display: "grid", gridTemplateColumns: "minmax(0,1fr)" },
        },
        [
          h("h2", { id: "request-heading" }, "Заявка"),
          h(ShlzInput, {
            label: "Тема заявки",
            name: "subject",
            required: true,
            modelValue: subject.value,
            "onUpdate:modelValue": (value) => (subject.value = value),
            "data-component-audit-id": "vue-input-request",
          }),
          routed.value &&
            h(ShlzSelect, {
              label: "Получатель заявки",
              name: "destination",
              modelValue: destination.value,
              options: destinations.value,
              "onUpdate:modelValue": (value) => (destination.value = value),
              "data-component-audit-id": "vue-select-request",
            }),
          h("div", { style: { display: "flex", flexWrap: "wrap" } }, [
            h(
              ShlzButton,
              {
                type: "button",
                onClick: () => (routed.value = !routed.value),
                "data-component-audit-id": "button-vue-request-toggle",
              },
              () => (routed.value ? "Без получателя" : "Указать получателя"),
            ),
            h(
              ShlzButton,
              {
                type: "button",
                disabled: !routed.value,
                onClick: () => replaceDestinations(regionalDestinations),
                "data-component-audit-id": "button-vue-request-refresh",
              },
              () => "Обновить список",
            ),
            h(
              ShlzButton,
              {
                type: "submit",
                "data-component-audit-id": "button-vue-request-submit",
              },
              () => "Отправить заявку",
            ),
            h(
              ShlzButton,
              {
                type: "reset",
                "data-component-audit-id": "button-vue-request-reset",
              },
              () => "Сбросить заявку",
            ),
          ]),
          h("output", { style: { overflowWrap: "anywhere" } }, result.value),
        ],
      );
  },
});
