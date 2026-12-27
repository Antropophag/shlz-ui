import { h, ref } from "vue";
import { ShlzBadge } from "@shlz/vue";

const sizes = ["small", "medium"];
const tones = ["blue", "invert", "neutral"];

export const BadgeExamples = {
  setup(_props, { expose }) {
    const leakedClicks = ref(0);
    const presentation = ref({
      kind: "count",
      content: "12",
      size: "small",
      tone: "blue",
      label: "12 unread notifications",
    });
    const inboxCount = ref("7");
    expose({
      setInboxCount: (value) => {
        inboxCount.value = value;
      },
      update: (next) => {
        presentation.value = { ...next };
      },
      readLeakedClicks: () => leakedClicks.value,
    });

    return () =>
      h(
        "section",
        {
          "aria-label": "Badge examples",
          style: { display: "grid", gap: "1rem", paddingBlock: "0.5rem" },
        },
        [
          h(
            "div",
            {
              id: "badge-live-composition",
              style: { display: "flex", alignItems: "center", gap: "0.5rem" },
            },
            [
              h(ShlzBadge, {
                ...presentation.value,
                class: "consumer-badge",
                id: "reactive-badge",
                style: "vertical-align:middle",
                "data-component-audit-id": "vue-badge-reactive",
                "data-consumer": "notifications",
                role: "status",
                tabindex: "0",
                "aria-live": "polite",
                onClick: () => leakedClicks.value++,
              }),
              h("span", "Notifications"),
            ],
          ),
          h(
            "button",
            {
              type: "button",
              id: "badge-parent-control",
              "aria-label": `Open inbox, ${inboxCount.value} unread messages`,
              style: {
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                justifySelf: "stretch",
              },
            },
            [
              "Inbox",
              h(ShlzBadge, {
                content: inboxCount.value,
                "data-component-audit-id": "vue-badge-contextual",
              }),
            ],
          ),
          h(
            "div",
            {
              id: "badge-matrix",
              style: {
                display: "grid",
                gridTemplateColumns: "repeat(2,max-content)",
                alignItems: "center",
                gap: "0.75rem",
                maxWidth: "140px",
              },
            },
            [
              ...sizes.flatMap((size) =>
                tones.flatMap((tone) =>
                  [
                    ["compact", "8"],
                    ["regular", "128"],
                  ].map(([shape, content]) =>
                    h(ShlzBadge, {
                      content,
                      size,
                      tone,
                      "data-case": `${size}-${tone}-${shape}`,
                      "data-component-audit-id": `vue-badge-${size}-${tone}-${shape}`,
                    }),
                  ),
                ),
              ),
              ...["blue", "neutral"].map((tone) =>
                h(ShlzBadge, {
                  kind: "dot",
                  tone,
                  "data-case": `dot-${tone}`,
                  "data-component-audit-id": `vue-badge-dot-${tone}`,
                }),
              ),
            ],
          ),
        ],
      );
  },
};
