import { createSSRApp, h, reactive } from "vue";

const part = (name) => `shlz-planner-schedule__${name}`;
const labels = (name, values) =>
  h(
    "ol",
    { class: part(`${name}s`) },
    values.map((value) => h("li", { class: part(name) }, value)),
  );

function Schedule({ label, days, slots, events, selectedId }, { emit }) {
  const appointments = events.map(
    ({ id, title, time, status, day, start, end, lane, laneCount }) =>
      h(
        "li",
        {
          key: id,
          class: part("event-slot"),
          style: {
            "--shlz-planner-day": day,
            "--shlz-planner-start": start,
            "--shlz-planner-end": end,
            "--shlz-planner-lane": lane,
            "--shlz-planner-lane-count": laneCount,
          },
        },
        [
          h(
            "button",
            {
              class: part("event"),
              type: "button",
              "data-tone": "accent",
              "aria-current": id === selectedId ? "true" : undefined,
              "aria-label": [title, days[day], time, status].join(", "),
              onClick: () => emit("select", id),
            },
            [
              h("span", { class: part("event-title") }, title),
              h("span", { class: part("event-time") }, time),
              h("span", { class: part("event-meta") }, status),
            ],
          ),
        ],
      ),
  );
  return h(
    "section",
    {
      class: "shlz-planner-schedule",
      "data-shlz-planner-schedule": "",
      "data-component-audit-id": "planner-schedule-vue-probe",
      "aria-label": label,
      style: {
        "--shlz-planner-day-count": days.length,
        "--shlz-planner-slot-count": slots.length,
      },
    },
    [
      h("div", { class: part("viewport"), tabindex: 0 }, [
        h("div", { class: part("canvas") }, [
          labels("day", days),
          labels("time", slots),
          h("div", { class: part("body") }, [
            ...days.map((_, day) =>
              h("div", {
                class: part("day-surface"),
                "aria-hidden": "true",
                style: { "--shlz-planner-day": day },
              }),
            ),
            h("ol", { class: part("events") }, appointments),
          ]),
        ]),
      ]),
    ],
  );
}
Schedule.emits = ["select"];

export function createPlanner(inputs) {
  const state = reactive(inputs);
  const requests = [];
  const app = createSSRApp({
    render() {
      const current = state.events.find(
        (event) => event.id === state.selectedId,
      );
      return h("div", [
        h(Schedule, { ...state, onSelect: (id) => requests.push(id) }),
        h("output", current?.status ?? "None"),
      ]);
    },
  });
  return { state, requests, app };
}
