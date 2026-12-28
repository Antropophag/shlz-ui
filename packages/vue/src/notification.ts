import {
  defineComponent,
  h,
  type HTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";
import { iconHref, iconViewBox } from "@shlz/icons";

export interface NotificationProps extends Pick<
  HTMLAttributes,
  "id" | "class" | "style"
> {
  [attribute: `data-${string}`]: unknown;
  title: string;
  message?: string;
  paint?: "default" | "danger" | "light";
  announcement?: "status" | "alert";
  checkmark?: boolean;
  spriteUrl: string;
  actionLabel?: string;
  actionDisabled?: boolean;
  closeLabel?: string;
  onAction?: (event: MouseEvent) => void;
  onClose?: (event: MouseEvent) => void;
}

export const feedbackProps = {
  title: { type: String, required: true },
  announcement: String as PropType<NotificationProps["announcement"]>,
  spriteUrl: { type: String, required: true },
  actionLabel: String,
  actionDisabled: Boolean,
  closeLabel: String,
} as const;

const NotificationImplementation = defineComponent({
  name: "ShlzNotification",
  inheritAttrs: false,
  props: {
    ...feedbackProps,
    message: String,
    paint: String as PropType<NotificationProps["paint"]>,
    checkmark: Boolean,
  },
  emits: {
    action: (_event: MouseEvent) => true,
    close: (_event: MouseEvent) => true,
  },
  setup(props, { attrs, emit }) {
    return () => renderFeedback(props, attrs, emit);
  },
});
export const ShlzNotification =
  NotificationImplementation as unknown as new () => Omit<
    InstanceType<typeof NotificationImplementation>,
    "$props"
  > & { $props: NotificationProps & VNodeProps };

export function renderFeedback(
  props: NotificationProps,
  attrs: Record<string, unknown>,
  emit: {
    (name: "action", event: MouseEvent): void;
    (name: "close", event: MouseEvent): void;
  },
  leading?: import("vue").VNode,
) {
  const icon = (name: "checkmark" | "close-remove") =>
    h(
      "svg",
      {
        class: "shlz-icon",
        "aria-hidden": "true",
        focusable: "false",
        viewBox: iconViewBox(name),
      },
      [h("use", { href: iconHref(props.spriteUrl, name) })],
    );

  const root = Object.fromEntries(
    Object.entries(attrs).filter(
      ([key]) => key === "id" || key === "style" || key.startsWith("data-"),
    ),
  );
  return h(
    "div",
    {
      ...root,
      class: [
        "shlz-notification",
        { "shlz-snackbar": !!leading },
        {
          "shlz-notification--danger": props.paint === "danger",
          "shlz-notification--light": props.paint === "light",
        },
        attrs.class,
      ],
    },
    [
      leading ??
        (props.checkmark
          ? h("span", { class: "shlz-notification__icon" }, [icon("checkmark")])
          : null),
      h(
        "div",
        {
          class: "shlz-notification__content",
          role: props.announcement === "alert" ? "alert" : "status",
        },
        [
          h("p", { class: "shlz-notification__title" }, props.title),
          props.message
            ? h("p", { class: "shlz-notification__message" }, props.message)
            : null,
        ],
      ),
      props.actionLabel?.trim()
        ? h(
            "button",
            {
              class: "shlz-notification__action",
              type: "button",
              disabled: props.actionDisabled,
              onClick: (event: MouseEvent) => {
                if (!props.actionDisabled) emit("action", event);
              },
            },
            props.actionLabel,
          )
        : null,
      props.closeLabel?.trim()
        ? h(
            "button",
            {
              class: "shlz-notification__close",
              type: "button",
              "aria-label": props.closeLabel,
              onClick: (event: MouseEvent) => emit("close", event),
            },
            [icon("close-remove")],
          )
        : null,
    ],
  );
}
