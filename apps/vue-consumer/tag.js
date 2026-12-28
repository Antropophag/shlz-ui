import { defineComponent, h, ref } from "vue";
import { ShlzTag } from "@shlz/vue";

export const TagExamples = defineComponent({
  name: "TagExamples",
  setup(_, { expose }) {
    const reactiveTag = ref({
      label: "Требует проверки",
      variant: "filled",
      attrs: {},
    });
    const mounted = ref(true);

    expose({
      configure: (next) => {
        if (Object.hasOwn(next, "attrs")) reactiveTag.value.attrs = next.attrs;
        if (Object.hasOwn(next, "label")) reactiveTag.value.label = next.label;
        if (Object.hasOwn(next, "variant"))
          reactiveTag.value.variant = next.variant;
      },
      setMounted: (next) => {
        mounted.value = next;
      },
      read: () => ({ ...reactiveTag.value, mounted: mounted.value }),
    });

    return () =>
      h(
        "section",
        {
          id: "tag-examples",
          "aria-label": "Метки заказа",
          style: "display:grid;gap:12px;justify-items:start;margin-block:16px",
        },
        [
          h(
            ShlzTag,
            { "data-component-audit-id": "vue-tag-filled" },
            () => "Новый заказ",
          ),
          h(
            ShlzTag,
            {
              variant: "outlined",
              "data-component-audit-id": "vue-tag-outlined",
            },
            () => "По гарантии",
          ),
          mounted.value &&
            h(
              ShlzTag,
              {
                ...reactiveTag.value.attrs,
                id: "reactive-tag",
                variant: reactiveTag.value.variant,
                class: "consumer-tag",
                style: "vertical-align:middle",
                "data-component-audit-id": "vue-tag-reactive",
              },
              () => reactiveTag.value.label,
            ),
          h(
            ShlzTag,
            {
              "data-component-audit-id": "vue-tag-long-label",
              style: "max-width:100%",
            },
            () => "Очень длинная метка с уточнением категории поставки",
          ),
          h("div", { id: "tag-narrow", style: "width:160px;max-width:100%" }, [
            h(
              ShlzTag,
              {
                variant: "outlined",
                "data-component-audit-id": "vue-tag-narrow",
                style: "max-width:100%",
              },
              () => "Длинная категория для узкого контейнера",
            ),
          ]),
        ],
      );
  },
});
