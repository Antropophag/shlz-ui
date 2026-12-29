import { isIsoDate } from "@shlz/behaviors";
import { defineComponent, h } from "vue";
const part = (name: string) => ({ class: `shlz-comment-feed__${name}` });
export const ShlzCommentFeed = defineComponent({
  name: "ShlzCommentFeed",
  props: { label: { type: String, required: true } },
  setup(props, { slots }) {
    return () =>
      h(
        "ol",
        { class: "shlz-comment-feed", "aria-label": props.label },
        slots.default?.(),
      );
  },
});
export const ShlzCommentItem = defineComponent({
  name: "ShlzCommentItem",
  props: {
    author: { type: String, required: true },
    time: { type: String, required: true },
    datetime: String,
    emphasis: Boolean,
  },
  setup(props, { slots }) {
    return () =>
      h(
        "li",
        { ...part("item"), "data-emphasis": props.emphasis || undefined },
        [
          slots.avatar &&
            h(
              "span",
              { ...part("avatar"), "aria-hidden": "true" },
              slots.avatar(),
            ),
          h("article", part("content"), [
            h("header", part("header"), [
              h("span", part("author"), props.author),
              props.datetime && isIsoDate(props.datetime)
                ? h(
                    "time",
                    { ...part("time"), datetime: props.datetime },
                    props.time,
                  )
                : h("span", part("time"), props.time),
            ]),
            h("div", part("body"), slots.default?.()),
            slots.attachments &&
              h("div", part("attachments"), slots.attachments()),
            slots.summary &&
              h("div", part("attachment-summary"), slots.summary()),
          ]),
          slots.actions &&
            h("div", { style: { gridColumn: "1 / -1" } }, slots.actions()),
        ],
      );
  },
});
export type CommentFeedProps = InstanceType<typeof ShlzCommentFeed>["$props"];
export type CommentItemProps = InstanceType<typeof ShlzCommentItem>["$props"];
