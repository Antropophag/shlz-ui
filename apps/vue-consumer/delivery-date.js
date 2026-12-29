import { ShlzDatePicker } from "@shlz/vue";
import { defineComponent, h, ref } from "vue";
export const DeliveryDate = defineComponent({
  setup() {
    const date = ref("2026-08-12");
    return () =>
      h("form", { "aria-label": "Срок поставки" }, [
        h(ShlzDatePicker, {
          id: "delivery-date-picker",
          "data-component-audit-id": "date-picker-calendar-vue-delivery",
          mode: "single",
          modelValue: date.value,
          label: "Дата поставки",
          calendarLabel: "Календарь поставки",
          locale: "ru-RU",
          name: "deliveryDate",
          required: true,
          "onUpdate:modelValue": (value) => {
            date.value = value;
          },
        }),
        h("output", `Поставка: ${date.value}`),
      ]);
  },
});
