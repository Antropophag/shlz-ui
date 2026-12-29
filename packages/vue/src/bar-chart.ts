import {
  BarChartController,
  validateBarChartData,
  type BarChartData,
  type BarChartVisibilityChangeDetail,
} from "@shlz/behaviors";
import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type PropType,
} from "vue";
export type { BarChartData };
export interface BarChartProps {
  data: BarChartData;
  plotLabel: string;
  legendLabel: string;
  tableLabel: string;
  tableCaption: string;
  categoryLabel: string;
  onVisibilityChange?: (ids: string[]) => void;
}
const label = { type: String, required: true } as const;
export const ShlzBarChart = defineComponent({
  name: "ShlzBarChart",
  props: {
    data: { type: Object as PropType<BarChartData>, required: true },
    plotLabel: label,
    legendLabel: label,
    tableLabel: label,
    tableCaption: label,
    categoryLabel: label,
  },
  emits: { visibilityChange: (_ids: string[]) => true },
  setup(props, { emit }) {
    const host = ref<HTMLElement>();
    const enhanced = ref(false);
    let controller: BarChartController | undefined;
    onMounted(() => {
      controller = new BarChartController(host.value!, props.data);
      enhanced.value = true;
    });
    watch(
      () => [
        props.data,
        props.plotLabel,
        props.legendLabel,
        props.tableLabel,
        props.tableCaption,
        props.categoryLabel,
      ],
      () => controller?.update(props.data),
      { flush: "post" },
    );
    onBeforeUnmount(() => controller?.destroy());
    return () => {
      const { categories, series } = validateBarChartData(props.data);
      return h("div", { class: "shlz-bar-chart-container" }, [
        h(
          "ul",
          { "aria-label": props.tableCaption, hidden: enhanced.value },
          categories.map((category) =>
            h("li", { key: category.id }, [
              category.label,
              ...series.map((item) =>
                h(
                  "span",
                  { key: item.id },
                  ` · ${item.label}: ${item.values.find((value) => value.categoryId === category.id)!.displayValue}`,
                ),
              ),
            ]),
          ),
        ),
        h("div", {
          class: "shlz-bar-chart--embedded",
          ref: host,
          "data-shlz-bar-chart": "",
          "data-plot-label": props.plotLabel,
          "data-legend-label": props.legendLabel,
          "data-table-label": props.tableLabel,
          "data-table-caption": props.tableCaption,
          "data-category-label": props.categoryLabel,
          "onShlz:bar-chart-visibility-change": (
            event: CustomEvent<BarChartVisibilityChangeDetail>,
          ) => emit("visibilityChange", event.detail.visibleSeriesIds),
        }),
      ]);
    };
  },
});
