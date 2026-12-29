import { h, ref, computed } from "vue";
import { ShlzBarChart } from "@shlz/vue";
export const Workload = {
  setup() {
    const previous = ref(false);
    const shown = ref(["opened", "closed"]);
    const reset = ref(0);
    const data = computed(() => {
      const categories = ["Понедельник", "Вторник", "Среда"].map(
        (label, index) => ({ id: String(index), label }),
      );
      function series(id, label, tone, counts) {
        return {
          id,
          label,
          tone,
          values: counts.map((value, index) => ({
            categoryId: String(index),
            value,
            displayValue: String(value),
          })),
        };
      }
      return {
        categories,
        series: [
          series(
            "opened",
            "Поступило",
            "blue",
            previous.value ? [15, 7, 8] : [12, 0, 6],
          ),
          series(
            "closed",
            "Закрыто",
            "violet",
            previous.value ? [6, 8, 7] : [4, 5, 3],
          ),
        ],
      };
    });
    return () => {
      const week = previous.value ? "Прошлая неделя" : "Текущая неделя";
      const total = data.value.series
        .filter(({ id }) => shown.value.includes(id))
        .flatMap((item) => item.values)
        .reduce((sum, item) => sum + item.value, 0);
      return h("section", { id: "workload" }, [
        h("h2", "Движение заявок"),
        h(
          "button",
          { type: "button", onClick: () => (previous.value = !previous.value) },
          previous.value ? "Текущая неделя" : "Прошлая неделя",
        ),
        h(
          "button",
          {
            type: "button",
            onClick: () => {
              reset.value++;
              shown.value = ["opened", "closed"];
            },
          },
          "Все серии",
        ),
        h(ShlzBarChart, {
          key: reset.value,
          "data-component-audit-id": "bar-chart-vue-workload",
          data: data.value,
          plotLabel: week,
          legendLabel: "Статусы",
          tableLabel: "Данные по дням",
          tableCaption: week,
          categoryLabel: "День",
          onVisibilityChange: (ids) => (shown.value = ids),
        }),
        h("output", `Операций: ${total}`),
      ]);
    };
  },
};
