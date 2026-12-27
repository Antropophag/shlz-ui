import { defineComponent, h, ref } from "vue";
import { ShlzStatus } from "@shlz/vue";

const paints = [
  "blue",
  "green",
  "bright-green",
  "source-blue",
  "orange",
  "purple",
  "cyan",
  "pink",
  "neutral",
];

export const RequestStatus = defineComponent({
  name: "RequestStatus",
  setup(_, { expose }) {
    const presentation = ref({
      text: "На согласовании у руководителя отдела материально-технического снабжения",
      paint: "orange",
    });
    const status = ref(null);
    expose({
      configure: (next) => Object.assign(presentation.value, next),
      read: () => ({
        className: status.value.element.className,
        tagName: status.value.element.tagName,
        text: status.value.element.textContent,
      }),
      element: () => status.value.element,
    });
    return () =>
      h(
        "section",
        {
          "aria-label": "Статус заявки",
          style: {
            display: "grid",
            gap: "12px",
            inlineSize: "240px",
            maxInlineSize: "100%",
          },
        },
        [
          h("div", { style: { overflowX: "auto" } }, [
            h(ShlzStatus, {
              ...presentation.value,
              ref: status,
              id: "request-status",
              class: "consumer-status",
              style: "vertical-align:middle",
              role: "status",
              "aria-live": "polite",
              tabindex: 0,
              onClick: () => {},
              "data-consumer-owned": "request",
              "data-component-audit-id": "vue-status-request",
            }),
          ]),
          h(
            "div",
            {
              id: "status-matrix",
              style: {
                display: "grid",
                justifyItems: "start",
                gap: "8px",
              },
            },
            paints.map((paint) =>
              h(ShlzStatus, {
                text: paint === "blue" ? "По умолчанию" : paint,
                ...(paint === "blue" ? {} : { paint }),
                "data-component-audit-id": `vue-status-${paint}`,
              }),
            ),
          ),
        ],
      );
  },
});
