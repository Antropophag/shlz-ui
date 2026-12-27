import { defineComponent, h, type PropType, type VNodeProps } from "vue";

export type BadgeSize = "small" | "medium";
export type BadgeCountTone = "blue" | "invert" | "neutral";
export type BadgeDotTone = "blue" | "neutral";

export type BadgeProps =
  | {
      kind?: "count";
      content: string;
      size?: BadgeSize;
      tone?: BadgeCountTone;
      label?: string;
    }
  | {
      kind: "dot";
      content?: never;
      size?: never;
      tone?: BadgeDotTone;
      label?: never;
    };

type RuntimeBadgeProps = {
  kind?: "count" | "dot";
  content?: string;
  size?: BadgeSize;
  tone?: BadgeCountTone;
  label?: string;
};

const allowedAttrs = (attrs: Record<string, unknown>) =>
  Object.fromEntries(
    Object.entries(attrs).filter(
      ([key]) =>
        key === "id" ||
        key === "style" ||
        key === "class" ||
        key.startsWith("data-"),
    ),
  );

const BadgeImplementation = defineComponent(
  (props: RuntimeBadgeProps, { attrs }) =>
    () => {
      const rootAttrs = allowedAttrs(attrs);
      if (props.kind === "dot") {
        const tone: BadgeDotTone =
          props.tone === "neutral" ? "neutral" : "blue";
        return h("span", {
          ...rootAttrs,
          class: [
            "shlz-badge-dot",
            tone === "neutral" && "shlz-badge-dot--neutral",
            attrs.class,
          ],
          "aria-hidden": "true",
        });
      }

      const content = typeof props.content === "string" ? props.content : "";
      const size: BadgeSize = props.size === "medium" ? "medium" : "small";
      const tone: BadgeCountTone = ["invert", "neutral"].includes(
        props.tone ?? "",
      )
        ? (props.tone as BadgeCountTone)
        : "blue";
      const label = typeof props.label === "string" ? props.label.trim() : "";
      return h(
        "span",
        {
          ...rootAttrs,
          class: [
            "shlz-badge",
            size === "medium" && "shlz-badge--lg",
            tone === "invert" && "shlz-badge--invert",
            tone === "neutral" && "shlz-badge--neutral",
            Array.from(content.trim()).length === 1 && "shlz-badge--single",
            attrs.class,
          ],
          "aria-label": label || undefined,
        },
        content,
      );
    },
  {
    name: "ShlzBadge",
    inheritAttrs: false,
    props: {
      kind: {
        type: String as PropType<RuntimeBadgeProps["kind"]>,
        default: "count",
        validator: (kind: string, props: Record<string, unknown>) => {
          if (kind === "count") return typeof props.content === "string";
          return (
            kind === "dot" &&
            props.content === undefined &&
            props.size === undefined &&
            props.label === undefined &&
            props.tone !== "invert"
          );
        },
      },
      content: {
        type: String,
        validator: (value: string) => value.trim().length > 0,
      },
      size: {
        type: String as PropType<BadgeSize>,
        validator: (size: string) => size === "small" || size === "medium",
      },
      tone: {
        type: String as PropType<BadgeCountTone>,
        validator: (tone: string) =>
          ["invert", "neutral", "blue"].includes(tone),
      },
      label: String,
    },
  },
);

export const ShlzBadge = BadgeImplementation as unknown as new () => Omit<
  InstanceType<typeof BadgeImplementation>,
  "$props"
> & { $props: BadgeProps & VNodeProps };
