import { hasContent, validTimestamp } from "./history-content.js";
import { defineComponent, h, type PropType, type Slot } from "vue";
const part = (name: string) => ({ class: `shlz-message-thread__${name}` });
function optionalPart(
  name: "avatar" | "attachments" | "meta",
  slot: Slot | undefined,
) {
  const content = slot?.();
  if (!hasContent(content)) return null;
  return name === "avatar"
    ? h("span", { ...part(name), "aria-hidden": "true" }, content)
    : h("div", part(name), content);
}

export const ShlzMessageThread = defineComponent({
  name: "ShlzMessageThread",
  props: { label: { type: String, required: true } },
  setup(props, { slots }) {
    return () =>
      h(
        "ol",
        { class: "shlz-message-thread", "aria-label": props.label },
        slots.default?.(),
      );
  },
});
export const ShlzMessageItem = defineComponent({
  name: "ShlzMessageItem",
  props: {
    direction: {
      type: String as PropType<"incoming" | "outgoing">,
      required: true,
    },
    author: { type: String, required: true },
    time: { type: String, required: true },
    datetime: String,
    grouped: Boolean,
  },
  setup(props, { slots }) {
    return () =>
      h(
        "li",
        {
          ...part("item"),
          "data-direction": props.direction,
          "data-grouped": props.grouped || undefined,
        },
        [
          props.direction === "incoming" &&
            optionalPart("avatar", slots.avatar),
          h("article", part("message"), [
            h("header", part("header"), [
              h("span", part("author"), props.author),
              props.datetime && validTimestamp(props.datetime)
                ? h(
                    "time",
                    { ...part("time"), datetime: props.datetime },
                    props.time,
                  )
                : h("span", part("time"), props.time),
            ]),
            h("div", part("bubble"), [
              h("div", part("body"), slots.default?.()),
              optionalPart("attachments", slots.attachments),
              optionalPart("meta", slots.meta),
            ]),
          ]),
        ],
      );
  },
});
export type MessageThreadProps = InstanceType<
  typeof ShlzMessageThread
>["$props"];
export type MessageItemProps = InstanceType<typeof ShlzMessageItem>["$props"];
