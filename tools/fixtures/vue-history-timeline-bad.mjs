import { h } from "vue";
export const ShlzHistoryTimeline = (_, { slots }) => h("ol", slots.default());
// Regression: accepts impossible dates.
export const ShlzHistoryEntry = ({ actor, datetime, time }, { slots }) =>
  h(
    "li",
    h("article", [
      actor,
      h("time", { class: "shlz-history-timeline__time", datetime }, time),
      slots.default(),
    ]),
  );
