import { isIsoDate } from "@shlz/behaviors";
import {
  Comment,
  Fragment,
  Text,
  defineComponent,
  h,
  isVNode,
  type PropType,
  type Slot,
} from "vue";

const part = (name: string) => ({ class: `shlz-message-thread__${name}` });
const zonedTime =
  /^T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d)$/;
function validTimestamp(value: string) {
  return (
    isIsoDate(value.slice(0, 10)) &&
    (value.length === 10 || zonedTime.test(value.slice(10)))
  );
}

function hasContent(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(hasContent);
  if (!isVNode(value))
    return (
      typeof value === "number" ||
      (typeof value === "string" && value.trim() !== "")
    );
  if (value.type === Fragment || value.type === Text)
    return hasContent(value.children);
  return value.type !== Comment;
}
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
