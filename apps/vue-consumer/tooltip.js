import { defineComponent, h, ref } from "vue";
import { ShlzButton, ShlzTooltip } from "@shlz/vue";

export const TooltipConsumer = defineComponent({
  name: "TooltipConsumer",
  setup(_, { expose }) {
    const visible = ref(true);
    const settings = ref({
      content: "Сохранить изменения",
      placement: "top",
      openDelay: 30,
      closeDelay: 30,
      offset: 8,
      multiline: false,
    });
    const activations = ref(0);

    expose({
      configure: (next) => Object.assign(settings.value, next),
      mount: (next) => {
        visible.value = next;
      },
      read: () => ({
        activations: activations.value,
        mounted: visible.value,
        settings: { ...settings.value },
      }),
    });

    return () =>
      h(
        "section",
        {
          id: "tooltip-consumer",
          "aria-label": "Tooltip consumer",
          style: {
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "24px",
            minHeight: "160px",
            padding: "32px",
          },
        },
        [
          visible.value &&
            h(
              ShlzTooltip,
              {
                ...settings.value,
                "data-component-audit-id": "vue-tooltip-save",
              },
              {
                default: () =>
                  h(
                    ShlzButton,
                    {
                      id: "tooltip-save",
                      "aria-describedby": "tooltip-save-hint",
                      onClick: () => activations.value++,
                    },
                    () => "Сохранить",
                  ),
              },
            ),
          h("span", { id: "tooltip-save-hint" }, "Горячая клавиша Ctrl+S"),
          h(
            ShlzTooltip,
            {
              content: "Нативная кнопка с независимым описанием",
              placement: "bottom-start",
              openDelay: 0,
              closeDelay: 0,
              multiline: true,
              "data-component-audit-id": "vue-tooltip-native",
            },
            {
              default: () =>
                h(
                  "button",
                  {
                    id: "tooltip-native",
                    type: "button",
                    onClick: () => activations.value++,
                  },
                  "Нативное действие",
                ),
            },
          ),
        ],
      );
  },
});
