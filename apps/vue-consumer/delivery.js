import { defineComponent, h, ref } from "vue";
import { ShlzRadio } from "@shlz/vue";

export const DeliveryPreferences = defineComponent({
  setup(_, { expose }) {
    const deliveryOptions = [
      ["mail", "Почтой"],
      ["courier", "Курьером", true],
      ["pickup", "Самовывоз из ближайшего пункта выдачи заказов"],
    ];
    const delivery = ref("mail");
    const backup = ref("pickup");
    const first = ref(null);
    const changes = [];
    expose({
      focus: () => first.value.element.focus(),
      select: (value) => {
        delivery.value = value;
      },
      read: () => ({ delivery: delivery.value, backup: backup.value, changes }),
    });
    const group = (name, legend, selection, options) =>
      h(
        "fieldset",
        {
          style: "min-inline-size:0;display:grid;gap:8px",
        },
        [
          h("legend", legend),
          ...options.map(([value, label, disabled = false]) => {
            const id = `${name}-${value}`;
            return h(ShlzRadio, {
              key: id,
              id,
              label,
              name,
              value,
              disabled,
              ref: id === "delivery-mail" ? first : undefined,
              "data-component-audit-id": `vue-radio-${id}`,
              modelValue: selection.value,
              "onUpdate:modelValue": (next) => {
                changes.push(["model", next]);
                selection.value = next;
              },
              onInput: (e) => changes.push([e.type, e.target.value]),
              onChange: (e) => changes.push([e.type, e.target.value]),
            });
          }),
        ],
      );
    return () =>
      h(
        "form",
        {
          id: "preferences",
          onReset: (e) => {
            e.preventDefault();
            delivery.value = "mail";
            backup.value = "pickup";
          },
        },
        [
          group("delivery", "Доставка", delivery, deliveryOptions),
          group("backup", "Запасной способ", backup, [
            ["mail", "Почтой"],
            ["pickup", "Самовывоз"],
          ]),
          h(
            "output",
            { id: "selected-delivery" },
            deliveryOptions.find(([value]) => value === delivery.value)?.[1] ??
              "Не выбрано",
          ),
        ],
      );
  },
});
