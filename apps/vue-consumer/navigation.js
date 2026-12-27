import { defineComponent, h, ref } from "vue";
import { ShlzLink } from "@shlz/vue";

export const FormNavigation = defineComponent({
  setup(_, { expose }) {
    const destination = ref({
      href: "#preferences",
      label: "Настройки доставки и резервного способа получения заказа",
      cancel: false,
    });
    const linkHandle = ref(null);
    const clicks = [];
    expose({
      configure: (next) => Object.assign(destination.value, next),
      read: () => ({ clicks, tag: linkHandle.value.element.tagName }),
    });
    return () => {
      const { href, label, cancel } = destination.value;
      return h(
        "nav",
        {
          "aria-label": "Разделы формы",
          style: "display:grid;justify-items:start;gap:8px",
        },
        [
          h(
            ShlzLink,
            {
              href,
              ref: linkHandle,
              target: "_self",
              rel: "bookmark",
              tabindex: 0,
              "data-component-audit-id": "vue-link-delivery",
              onClick: (clickEvent) => {
                clicks.push(href);
                if (cancel) clickEvent.preventDefault();
              },
            },
            () => label,
          ),
          h(
            ShlzLink,
            { href: null, "data-component-audit-id": "vue-link-history" },
            () => "История заказов недоступна",
          ),
          h(
            ShlzLink,
            {
              href: "#notification-settings",
              "data-component-audit-id": "vue-link-alerts",
            },
            () => "Настройки уведомлений",
          ),
        ],
      );
    };
  },
});
