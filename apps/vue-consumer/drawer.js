import { defineComponent, h, nextTick, ref } from "vue";
import { ShlzButton, ShlzDrawer } from "@shlz/vue";

export const DrawerExperience = defineComponent({
  props: { initiallyOpen: Boolean },
  setup(props, { expose }) {
    const open = ref(props.initiallyOpen);
    const confirmed = ref(false);
    const mounted = ref(true);
    const review = ref(null);
    const events = [];
    const settings = ref({
      accept: true,
      prevent: false,
      backdropClose: false,
      closeLabel: "Закрыть окно",
      title: "Проверка заказа",
      note: "Заказ готов к отправке.",
      disabled: false,
    });
    const stress = ref(false);
    const update = (value) => {
      events.push(value);
      if (settings.value.accept) open.value = value;
    };
    expose({
      configure: (next) => Object.assign(settings.value, next),
      setOpen: (value) => {
        open.value = value;
      },
      mount: (value) => {
        mounted.value = value;
      },
      reopen: async () => {
        open.value = false;
        await nextTick();
        open.value = true;
      },
      read: () => ({
        events: [...events],
        open: open.value,
        drawer: review.value?.dialog?.matches(":modal") ?? false,
        result: review.value?.dialog?.returnValue,
      }),
    });
    return () =>
      h("section", { "aria-label": "Отправка заказа" }, [
        h(
          ShlzButton,
          {
            id: "drawer-review-order",
            "data-component-audit-id": "button-vue-drawer-review-order",
            disabled: settings.value.disabled,
            onClick: () => {
              open.value = true;
            },
          },
          () => "Проверить заказ",
        ),
        h(
          "output",
          { id: "drawer-order-result" },
          confirmed.value ? "Отправлен" : "Черновик",
        ),
        mounted.value &&
          h(
            ShlzDrawer,
            {
              ref: review,
              class: "drawer-order-review",
              "data-component-audit-id": "vue-drawer-order-consumer",
              "data-note": settings.value.note,
              modelValue: open.value,
              "aria-modal": "false",
              "onUpdate:modelValue": update,
              onCancel: (event) => {
                events.push("cancel");
                if (settings.value.prevent) event.preventDefault();
              },
              onClose: (value) => {
                events.push(`close:${value}`);
                if (value === "send" && !open.value) confirmed.value = true;
              },
              title: settings.value.title,
              closeLabel: settings.value.closeLabel,
              backdropClose: settings.value.backdropClose,
            },
            {
              default: () =>
                h(
                  "form",
                  { id: "drawer-order-form", method: "dialog" },
                  settings.value.note,
                ),
              footer: ({ close }) => [
                h(
                  ShlzButton,
                  {
                    size: "sm",
                    autofocus: true,
                    "data-component-audit-id": "button-vue-drawer-order-cancel",
                    onClick: () => close("later"),
                  },
                  () => "Позже",
                ),
                h(
                  ShlzButton,
                  {
                    size: "sm",
                    type: "submit",
                    form: "drawer-order-form",
                    value: "send",
                    variant: "primary",
                    "data-component-audit-id": "button-vue-drawer-order-send",
                  },
                  () => "Отправить",
                ),
              ],
            },
          ),
        h(
          ShlzButton,
          {
            id: "drawer-review-terms",
            "data-component-audit-id": "button-vue-drawer-terms",
            onClick: () => {
              stress.value = true;
            },
          },
          () => "Условия заказа",
        ),
        h(
          ShlzDrawer,
          {
            id: "drawer-terms-dialog",
            "data-component-audit-id": "vue-drawer-terms-stress",
            title: "Условия заказа",
            modelValue: stress.value,
            "onUpdate:modelValue": (value) => {
              stress.value = value;
            },
          },
          {
            default: () => "Условия доставки и порядок оплаты. ".repeat(150),
            footer: () =>
              h(
                ShlzButton,
                {
                  size: "sm",
                  "data-component-audit-id": "button-vue-drawer-terms-done",
                  "data-shlz-drawer-close": "read",
                },
                () => "Прочитано",
              ),
          },
        ),
      ]);
  },
});
