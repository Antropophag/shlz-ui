import { h, ref } from "vue";
import { ShlzPlannerSchedule } from "@shlz/vue";
const period = { day: 0, start: 0, end: 3, laneCount: 2, time: "09:00–10:30" };
const assignments = [
  {
    ...period,
    id: "north",
    lane: 0,
    title: "Осмотр",
    status: "Назначен",
    crew: "Бригада №1",
    address: "Северная, 12",
  },
  {
    ...period,
    id: "south",
    lane: 1,
    title: "Ремонт",
    status: "В работе",
    crew: "Бригада №2",
    address: "Южная, 5",
  },
];
export const Dispatcher = {
  setup() {
    const selectedId = ref(assignments[0].id);
    return () => {
      const current = assignments.find((item) => item.id === selectedId.value);
      return h("section", { "aria-label": "Диспетчер" }, [
        h(ShlzPlannerSchedule, {
          "data-component-audit-id": "planner-schedule-vue-dispatch",
          label: "Выезды",
          days: ["Пн", "Вт", "Ср", "Чт", "Пт"],
          slots: ["09:00", "09:30", "10:00"],
          events: assignments,
          selectedId: selectedId.value,
          onSelect: (id) => {
            selectedId.value = id;
          },
        }),
        h(
          "output",
          { "aria-live": "polite" },
          `${current.crew}: ${current.title}, ${current.address} — ${current.status}`,
        ),
      ]);
    };
  },
};
