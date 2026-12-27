import { defineComponent, h, type PropType } from "vue";

export type AvatarContent =
  | { kind: "text"; text: string; src?: never }
  | { kind: "image" | "icon"; src: string; text?: never };

export interface AvatarProps {
  content: AvatarContent;
  size?: 24 | 32 | 40 | 64;
  label?: string;
}

export const ShlzAvatar = defineComponent({
  name: "ShlzAvatar",
  inheritAttrs: false,
  props: {
    content: { type: Object as PropType<AvatarContent>, required: true },
    size: Number as PropType<AvatarProps["size"]>,
    label: String,
  },
  setup(props, { attrs }) {
    return () => {
      const { content, size = 32 } = props;
      const label = props.label?.trim() ?? "";
      const rootAttributes = Object.fromEntries(
        Object.entries(attrs).filter(
          ([key]) => ["id", "style"].includes(key) || key.startsWith("data-"),
        ),
      );
      if (content.kind !== "image") {
        if (label) {
          rootAttributes.role = "img";
          rootAttributes["aria-label"] = label;
        } else rootAttributes["aria-hidden"] = "true";
      }
      return h(
        "span",
        {
          ...rootAttributes,
          class: [
            "shlz-avatar",
            `shlz-avatar--${size}`,
            { "shlz-avatar--icon": content.kind === "icon" },
            attrs.class,
          ],
        },
        content.kind === "text"
          ? content.text
          : [
              h("img", {
                class: `shlz-avatar__${content.kind}`,
                src: content.src,
                alt: content.kind === "image" ? label : "",
              }),
            ],
      );
    };
  },
});
