import { defineComponent, h, type PropType, type Slot } from "vue";
import { hasContent, validTimestamp } from "./history-content.js";
const part = (name: string) => ({ class: `shlz-history-timeline__${name}` });
const label = { type: String, required: true } as const;
export const ShlzHistoryTimeline = defineComponent({
  name: "ShlzHistoryTimeline",
  props: { label },
  setup(props, { slots }) {
    return () =>
      h(
        "ol",
        { class: "shlz-history-timeline", "aria-label": props.label },
        slots.default?.(),
      );
  },
});
export const ShlzHistoryPeriod = defineComponent({
  name: "ShlzHistoryPeriod",
  props: { periodId: label, label },
  setup(props) {
    return () =>
      h("li", part("period"), h("span", { id: props.periodId }, props.label));
  },
});
function payload(name: string, slot?: Slot) {
  const content = slot?.();
  if (!hasContent(content)) return null;
  return h(name === "quote" ? "blockquote" : "div", part(name), content);
}
type HistoryKind =
  "created" | "status" | "comment" | "field" | "tags" | "people" | "attachment";
export const ShlzHistoryEntry = defineComponent({
  name: "ShlzHistoryEntry",
  props: {
    kind: { type: String as PropType<HistoryKind>, required: true },
    periodId: String,
    actor: String,
    action: String,
    time: label,
    datetime: String,
  },
  setup(props, { slots }) {
    return () =>
      h(
        "li",
        {
          ...part("entry"),
          "data-history-kind": props.kind,
          "aria-describedby": props.periodId,
        },
        h("article", part("content"), [
          props.actor || props.action
            ? h("header", part("header"), [
                props.actor && h("span", part("actor"), props.actor),
                props.action && h("span", part("action"), props.action),
              ])
            : null,
          payload("description", slots.default),
          payload("values", slots.values),
          payload("quote", slots.quote),
          payload("tags", slots.tags),
          payload("people", slots.people),
          payload("attachment", slots.attachment),
          slots.actions?.(),
          props.datetime && validTimestamp(props.datetime)
            ? h(
                "time",
                { ...part("time"), datetime: props.datetime },
                props.time,
              )
            : h("span", part("time"), props.time),
        ]),
      );
  },
});
export type HistoryTimelineProps = InstanceType<
  typeof ShlzHistoryTimeline
>["$props"];
export type HistoryPeriodProps = InstanceType<
  typeof ShlzHistoryPeriod
>["$props"];
export type HistoryEntryProps = InstanceType<typeof ShlzHistoryEntry>["$props"];
