import { defineComponent, h, type PropType } from "vue";
export interface PlannerScheduleEvent {
  readonly id: string;
  readonly title: string;
  readonly time: string;
  readonly status: string;
  readonly day: number;
  readonly start: number;
  readonly end: number;
  readonly lane: number;
  readonly laneCount: 1 | 2;
}
const part = (name: string) => `shlz-planner-schedule__${name}`;
const labels = (name: string, values: readonly string[]) =>
  h(
    "ol",
    { class: part(`${name}s`) },
    values.map((value) => h("li", { class: part(name) }, value)),
  );

export const ShlzPlannerSchedule = defineComponent({
  name: "ShlzPlannerSchedule",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    days: { type: Array as PropType<readonly string[]>, required: true },
    slots: { type: Array as PropType<readonly string[]>, required: true },
    events: {
      type: Array as PropType<readonly PlannerScheduleEvent[]>,
      required: true,
    },
    selectedId: {
      type: [String, null] as PropType<string | null>,
      required: true,
    },
  },
  emits: { select: (id: string) => id.length > 0 },
  setup(props, { emit, attrs }) {
    return () => {
      const { label, days, slots, events, selectedId } = props;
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
          "data-component-audit-id": attrs["data-component-audit-id"],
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
    };
  },
});
export type PlannerScheduleProps = InstanceType<
  typeof ShlzPlannerSchedule
>["$props"];
