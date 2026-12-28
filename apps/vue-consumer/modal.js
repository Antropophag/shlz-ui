import { defineComponent, h, nextTick, ref } from "vue";
import { ShlzButton, ShlzModal } from "@shlz/vue";

export const ModalExperience = defineComponent({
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
        modal: review.value?.dialog?.matches(":modal") ?? false,
        result: review.value?.dialog?.returnValue,
      }),
    });
    return () =>
      h("section", { "aria-label": "Отправка заказа" }, [
        h(
          ShlzButton,
          {
            id: "review-order",
            "data-component-audit-id": "button-vue-review-order",
            disabled: settings.value.disabled,
            onClick: () => {
              open.value = true;
            },
          },
          () => "Проверить заказ",
        ),
        h(
          "output",
          { id: "order-result" },
          confirmed.value ? "Отправлен" : "Черновик",
        ),
        mounted.value &&
          h(
            ShlzModal,
            {
              ref: review,
              class: "order-review",
              "data-component-audit-id": "vue-modal-order-consumer",
              "data-note": settings.value.note,
              modelValue: open.value,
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
                  { id: "order-form", method: "dialog" },
                  settings.value.note,
                ),
              footer: ({ close }) => [
                h(
                  ShlzButton,
                  {
                    size: "sm",
                    autofocus: true,
                    "data-component-audit-id": "button-vue-order-cancel",
                    onClick: () => close("later"),
                  },
                  () => "Позже",
                ),
                h(
                  ShlzButton,
                  {
                    size: "sm",
                    type: "submit",
                    form: "order-form",
                    value: "send",
                    variant: "primary",
                    "data-component-audit-id": "button-vue-order-send",
                  },
                  () => "Отправить",
                ),
              ],
            },
          ),
        h(
          ShlzButton,
          {
            id: "review-terms",
            "data-component-audit-id": "button-vue-terms",
            onClick: () => {
              stress.value = true;
            },
          },
          () => "Условия заказа",
        ),
        h(
          ShlzModal,
          {
            id: "terms-dialog",
            "data-component-audit-id": "vue-modal-terms-stress",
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
                  "data-component-audit-id": "button-vue-terms-done",
                  "data-shlz-modal-close": "read",
                },
                () => "Прочитано",
              ),
          },
        ),
      ]);
  },
});
