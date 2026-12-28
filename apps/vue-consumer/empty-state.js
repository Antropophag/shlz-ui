import { defineComponent, h, ref } from "vue";
import { ShlzButton, ShlzEmptyState } from "@shlz/vue";

const sourceReference = (name) =>
  `/apps/showcase/generated/source-references/${name}.svg`;

const simpleVisual = () =>
  h(
    "svg",
    {
      viewBox: "78 1 64 39",
      "aria-hidden": "true",
      focusable: "false",
    },
    [
      h("path", {
        d: "M110 39.7031C127.673 39.7031 142 36.5923 142 32.755C142 28.9177 127.673 25.807 110 25.807C92.3269 25.807 78 28.9177 78 32.755C78 36.5923 92.3269 39.7031 110 39.7031Z",
        fill: "#EEF0F4",
      }),
      h("path", {
        d: "M133 13.6653L122.854 2.24866C122.367 1.47048 121.656 1 120.907 1H99.093C98.344 1 97.633 1.47048 97.146 2.24767L87 13.6663V22.8367H133V13.6653Z",
        fill: "none",
        stroke: "#0B1623",
        "stroke-opacity": ".1",
      }),
      h("path", {
        d: "M119.613 16.8127C119.613 15.2197 120.607 13.9045 121.84 13.9035H133V31.9059C133 34.0131 131.68 35.7402 130.05 35.7402H89.95C88.32 35.7402 87 34.0121 87 31.9059V13.9035H98.16C99.393 13.9035 100.387 15.2167 100.387 16.8098V16.8316C100.387 18.4247 101.392 19.7111 102.624 19.7111H117.376C118.608 19.7111 119.613 18.4128 119.613 16.8197V16.8127Z",
        fill: "#EEF0F4",
        stroke: "#0B1623",
        "stroke-opacity": ".1",
      }),
    ],
  );

const imageVisual = (name) => h("img", { src: sourceReference(name), alt: "" });

const matrix = [
  {
    variant: "simple",
    visual: simpleVisual,
    title: "Ничего не найдено",
  },
  {
    variant: "customize",
    visual: () => imageVisual("empty-customize"),
    title: "Ничего не найдено",
    action: "Загрузить файл",
  },
  {
    variant: "basic",
    visualLabel: "  Пустая папка  ",
    visual: () => imageVisual("empty-basic"),
    title: "Ничего не найдено",
    description: "Текст",
    action: "Загрузить файл",
  },
];

export const EmptyStateExamples = defineComponent({
  name: "EmptyStateExamples",
  setup(_, { expose }) {
    const visible = ref(true);
    const variant = ref("fluid");
    const headingLevel = ref(3);
    const description = ref(
      "Измените параметры поиска или сбросьте фильтры, чтобы увидеть доступные документы.",
    );
    const visualLabel = ref("");
    const actions = ref(0);
    const retries = ref(0);
    const retry = ref(false);
    const root = ref(null);

    expose({
      configure: (next) => {
        if ("visible" in next) visible.value = next.visible;
        if ("retry" in next) retry.value = next.retry;
        if ("variant" in next) variant.value = next.variant;
        if ("headingLevel" in next) headingLevel.value = next.headingLevel;
        if ("description" in next) description.value = next.description;
        if ("visualLabel" in next) visualLabel.value = next.visualLabel;
      },
      read: () => ({
        actions: actions.value,
        retries: retries.value,
        connected: root.value?.element?.isConnected ?? false,
        element: root.value?.element ?? null,
      }),
    });

    const sourceExample = (entry) =>
      h(
        ShlzEmptyState,
        {
          key: entry.variant,
          variant: entry.variant,
          visualLabel: entry.visualLabel,
          headingLevel: 4,
          "data-component-audit-id": `vue-empty-state-${entry.variant}`,
          "data-empty-state-variant": entry.variant,
        },
        {
          visual: entry.visual,
          title: () => entry.title,
          ...(entry.description
            ? { description: () => entry.description }
            : {}),
          ...(entry.action
            ? {
                actions: () =>
                  h(
                    ShlzButton,
                    {
                      variant: "primary",
                      size: entry.variant === "customize" ? "sm" : "md",
                      "data-component-audit-id": `button-vue-empty-state-${entry.variant}`,
                    },
                    () => entry.action,
                  ),
              }
            : {}),
        },
      );

    const actionSlot = (label, counter) => () =>
      h(
        ShlzButton,
        {
          "data-component-audit-id": "button-vue-empty-state-results",
          onClick: () => counter.value++,
        },
        () => label,
      );
    const resetAction = actionSlot("Сбросить условия", actions);
    const retryAction = actionSlot("Повторить поиск", retries);

    return () =>
      h("section", { id: "vue-empty-state-examples" }, [
        h("h2", "Vue Empty State"),
        h(
          "div",
          {
            id: "vue-empty-state-matrix",
            style:
              "display:flex;flex-wrap:wrap;align-items:flex-start;gap:32px",
          },
          matrix.map(sourceExample),
        ),
        visible.value &&
          h(
            ShlzEmptyState,
            {
              ref: root,
              variant: variant.value,
              headingLevel: headingLevel.value,
              visualLabel: visualLabel.value,
              "data-component-audit-id": "vue-empty-state-results",
              id: "vue-empty-results",
              style: "max-width:280px;margin-block:32px",
            },
            {
              visual: () => h("span", { "aria-hidden": "true" }, "□"),
              title: () => "По вашему запросу документы пока не найдены",
              ...(description.value
                ? { description: () => description.value }
                : {}),
              actions: retry.value ? retryAction : resetAction,
            },
          ),
      ]);
  },
});
