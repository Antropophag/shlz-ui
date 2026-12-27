import { defineComponent, h, ref } from "vue";
import { ShlzSwitch } from "@shlz/vue";

export const NotificationSettings = defineComponent({
  setup(_, { expose }) {
    const alerts = ref(false);
    const details = ref(true);
    const locked = ref(false);
    const control = ref(null);
    const edits = [];
    expose({
      focus: () => control.value.element.focus(),
      lock: (value) => {
        locked.value = value;
      },
      read: () => ({ alerts: alerts.value, details: details.value, edits }),
    });
    return () =>
      h(
        "form",
        {
          id: "notification-settings",
          style: "display:grid;gap:8px",
          onReset: (e) => {
            e.preventDefault();
            alerts.value = false;
            details.value = true;
          },
        },
        [
          h(ShlzSwitch, {
            ref: control,
            label: "Уведомления",
            name: "alerts",
            value: "enabled",
            "data-component-audit-id": "vue-switch-alerts",
            modelValue: alerts.value,
            disabled: locked.value,
            "onUpdate:modelValue": (next) => {
              alerts.value = next;
              edits.push(["model", next]);
            },
            onInput: (e) => edits.push([e.type, e.target.checked]),
            onChange: (e) => edits.push([e.type, e.target.checked]),
          }),
          h(ShlzSwitch, {
            size: "small",
            label: "Показывать текст сообщения в уведомлении",
            name: "details",
            value: "visible",
            "data-component-audit-id": "vue-switch-details",
            modelValue: details.value,
            disabled: locked.value,
            "onUpdate:modelValue": (next) => {
              details.value = next;
            },
          }),
          h(
            "output",
            { id: "notification-preview" },
            alerts.value
              ? details.value
                ? "Заказ готов к выдаче"
                : "Новое уведомление"
              : "Уведомления выключены",
          ),
        ],
      );
  },
});
