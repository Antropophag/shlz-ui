import { defineComponent, h, ref } from "vue";
import { ShlzSegment } from "@shlz/vue";

const spriteUrl = "/packages/icons/dist/sprite.svg";
const baseOptions = [
  {
    value: "month",
    label: "30 дней",
    icon: { name: "calendar-interface", spriteUrl },
  },
  { value: "quarter", label: "90 дней" },
  { value: "year", label: "Год", disabled: true },
];

export const ReportingPeriod = defineComponent({
  name: "ReportingPeriod",
  setup(_, { expose }) {
    const value = ref("month");
    const options = ref(baseOptions);
    const disabled = ref(false);
    const visible = ref(true);
    const segment = ref(null);
    const changes = [];

    expose({
      focus: () =>
        segment.value?.element?.querySelector("input:not(:disabled)")?.focus(),
      read: () => ({ value: value.value, changes: [...changes] }),
      select: (next) => {
        value.value = next;
      },
      configure: (next) => {
        if ("options" in next) options.value = next.options;
        if ("disabled" in next) disabled.value = next.disabled;
        if ("visible" in next) visible.value = next.visible;
      },
    });

    const record = (event) => changes.push([event.type, event.target.value]);
    const update = (next) => {
      changes.push(["model", next]);
      value.value = next;
    };

    return () =>
      h("section", { "aria-label": "Отчётный период" }, [
        h("form", { id: "segment-period-form" }, [
          visible.value &&
            h(ShlzSegment, {
              ref: segment,
              label: "Период отчёта",
              name: "reportingPeriod",
              options: options.value,
              modelValue: value.value,
              disabled: disabled.value,
              required: true,
              form: "segment-period-form",
              "data-component-audit-id": "vue-segment-reporting-period",
              "onUpdate:modelValue": update,
              onInput: record,
              onChange: record,
            }),
          h("output", { id: "selected-segment-period" }, value.value ?? "none"),
        ]),
        h(
          "div",
          {
            id: "segment-size-matrix",
            style:
              "display:grid;gap:12px;justify-items:start;margin-block:16px;overflow-x:auto;padding-block:4px",
          },
          ["small", "medium", "large"].map((size) =>
            h(ShlzSegment, {
              key: size,
              label: `${size} Segment`,
              name: `segment-${size}`,
              size,
              options: [
                {
                  value: "list",
                  label: "Список",
                  icon: { name: "list", spriteUrl },
                },
                {
                  value: "cards",
                  label: "Карточки",
                  icon: { name: "gallery-view", spriteUrl },
                },
                { value: "disabled", label: "Недоступно", disabled: true },
              ],
              modelValue: "list",
              "data-component-audit-id": `vue-segment-matrix-${size}`,
            }),
          ),
        ),
        h("div", { style: "inline-size:180px;max-inline-size:100%" }, [
          h(ShlzSegment, {
            label: "Узкий период",
            name: "segment-stress",
            options: [
              { value: "short", label: "Сейчас" },
              {
                value: "long",
                label: "ОченьДлинныйНеразрывныйОтчётныйПериод",
              },
            ],
            modelValue: "short",
            "data-component-audit-id": "vue-segment-content-stress",
          }),
        ]),
      ]);
  },
});
