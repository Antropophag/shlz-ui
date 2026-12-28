import { defineComponent, h, nextTick, ref } from "vue";
import { ShlzButton } from "@shlz/vue";

export function defineDialogExperience({ name, component, prefix }) {
  const isModal = prefix === "modal";
  const idPrefix = isModal ? "" : "drawer-";
  const auditPrefix = isModal ? "vue-" : "vue-drawer-";
  const block = `shlz-${prefix}`;

  return defineComponent({
    name,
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
          [prefix]: review.value?.dialog?.matches(":modal") ?? false,
          result: review.value?.dialog?.returnValue,
        }),
      });
      const auditId = (suffix) => `button-${auditPrefix}${suffix}`;
      return () =>
        h("section", { "aria-label": "Отправка заказа" }, [
          h(
            ShlzButton,
            {
              id: `${idPrefix}review-order`,
              "data-component-audit-id": auditId("review-order"),
              disabled: settings.value.disabled,
              onClick: () => {
                open.value = true;
              },
            },
            () => "Проверить заказ",
          ),
          h(
            "output",
            { id: `${idPrefix}order-result` },
            confirmed.value ? "Отправлен" : "Черновик",
          ),
          mounted.value &&
            h(
              component,
              {
                ref: review,
                class: `${idPrefix}order-review`,
                "data-component-audit-id": `vue-${prefix}-order-consumer`,
                "data-note": settings.value.note,
                modelValue: open.value,
                ...(isModal ? {} : { "aria-modal": "false" }),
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
                    { id: `${idPrefix}order-form`, method: "dialog" },
                    settings.value.note,
                  ),
                footer: ({ close }) => [
                  h(
                    ShlzButton,
                    {
                      size: "sm",
                      autofocus: true,
                      "data-component-audit-id": auditId("order-cancel"),
                      onClick: () => close("later"),
                    },
                    () => "Позже",
                  ),
                  h(
                    ShlzButton,
                    {
                      size: "sm",
                      type: "submit",
                      form: `${idPrefix}order-form`,
                      value: "send",
                      variant: "primary",
                      "data-component-audit-id": auditId("order-send"),
                    },
                    () => "Отправить",
                  ),
                ],
              },
            ),
          h(
            ShlzButton,
            {
              id: `${idPrefix}review-terms`,
              "data-component-audit-id": auditId("terms"),
              onClick: () => {
                stress.value = true;
              },
            },
            () => "Условия заказа",
          ),
          h(
            component,
            {
              id: `${idPrefix}terms-dialog`,
              "data-component-audit-id": `vue-${prefix}-terms-stress`,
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
                    "data-component-audit-id": auditId("terms-done"),
                    [`data-${block}-close`]: "read",
                  },
                  () => "Прочитано",
                ),
            },
          ),
        ]);
    },
  });
}
