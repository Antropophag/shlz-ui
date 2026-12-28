import { defineComponent, h, nextTick, ref } from "vue";
import { ShlzButton, ShlzDrawer, ShlzModal, ShlzPopover } from "@shlz/vue";

export const DeliveryReview = defineComponent({
  name: "DeliveryReview",
  setup() {
    const drawer = ref(false),
      confirmation = ref(false),
      terms = ref(false);
    const accepted = ref(false),
      mounted = ref(true),
      review = ref(null);
    const apply = async () => {
      accepted.value = true;
      terms.value = false;
      confirmation.value = false;
      mounted.value = false;
      await nextTick();
      review.value?.element?.focus();
    };
    const panel = () =>
      h(
        ShlzPopover,
        {
          "data-component-audit-id": "vue-popover-delivery",
          role: "region",
          "aria-label": "Условия доставки",
          triggerAttrs: { class: "shlz-button", autofocus: true },
          modelValue: terms.value,
          "onUpdate:modelValue": (value) => {
            terms.value = value;
          },
        },
        {
          trigger: () => "Условия",
          default: () =>
            h(
              "div",
              { class: "shlz-popover__body shlz-popover__body--fluid" },
              [
                h(
                  "p",
                  "Курьер свяжется с получателем для согласования времени доставки по указанному адресу.",
                ),
                h(
                  ShlzButton,
                  {
                    "data-component-audit-id": "button-vue-delivery-apply",
                    "data-vue-popover-done": "",
                    onClick: apply,
                  },
                  () => "Принять",
                ),
              ],
            ),
        },
      );
    return () =>
      h("section", { id: "delivery-review" }, [
        h(
          ShlzButton,
          {
            "data-component-audit-id": "button-vue-delivery-start",
            onClick: () => {
              drawer.value = true;
            },
          },
          () => "Доставка",
        ),
        h(
          ShlzDrawer,
          {
            "data-component-audit-id": "vue-drawer-delivery",
            title: "Способ доставки",
            closeLabel: "Закрыть выбор",
            modelValue: drawer.value,
            "onUpdate:modelValue": (value) => {
              drawer.value = value;
            },
          },
          () => [
            h("output", accepted.value ? "Выбран курьер" : "Не выбран"),
            h(
              ShlzButton,
              {
                ref: review,
                autofocus: true,
                "data-component-audit-id": "button-vue-delivery-review",
                onClick: () => {
                  mounted.value = true;
                  confirmation.value = true;
                },
              },
              () => "Выбрать курьера",
            ),
            mounted.value &&
              h(
                ShlzModal,
                {
                  "data-component-audit-id": "vue-modal-delivery",
                  title: "Курьерская доставка",
                  closeLabel: "Закрыть подтверждение",
                  modelValue: confirmation.value,
                  "onUpdate:modelValue": (value) => {
                    confirmation.value = value;
                    if (!value) terms.value = false;
                  },
                },
                panel,
              ),
          ],
        ),
      ]);
  },
});
