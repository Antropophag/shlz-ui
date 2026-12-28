import { defineComponent, h, type VNodeProps, type PropType } from "vue";
import {
  feedbackProps,
  renderFeedback,
  type NotificationProps,
} from "./notification.js";

// UI Kit – Basic elements.zip: components/Snackbar/variants/Number=5…0.svg
const snackbarProgressPaths = Object.freeze({
  5: "M32 46C41.3888 46 49 38.3888 49 29C49 19.6112 41.3888 12 32 12C22.6112 12 15 19.6112 15 29C15 38.3888 22.6112 46 32 46ZM32 49C43.0457 49 52 40.0457 52 29C52 17.9543 43.0457 9 32 9C20.9543 9 12 17.9543 12 29C12 40.0457 20.9543 49 32 49Z",
  4: "M49 29C49 38.3888 41.3888 46 32 46C22.6112 46 15 38.3888 15 29C15 19.6112 22.6112 12 32 12V9C20.9543 9 12 17.9543 12 29C12 40.0457 20.9543 49 32 49C43.0457 49 52 40.0457 52 29C52 26.3477 51.4837 23.8161 50.5462 21.5L47.9109 23C48.6148 24.8658 49 26.8879 49 29Z",
  3: "M44.6402 44.5L42.955 42C39.9963 44.4958 36.1738 46 32 46C22.6112 46 15 38.3888 15 29C15 19.6112 22.6112 12 32 12V9C20.9543 9 12 17.9543 12 29C12 40.0457 20.9543 49 32 49C36.7945 49 41.195 47.3129 44.6402 44.5Z",
  2: "M17.7171 43L20 41.0416C16.9114 37.9636 15 33.705 15 29C15 19.6112 22.6112 12 32 12V9C20.9543 9 12 17.9543 12 29C12 34.4509 14.1806 39.3925 17.7171 43Z",
  1: "M15.294 18L17.7171 19.7767C20.7454 15.0969 26.011 12 32 12V9C25.0179 9 18.8715 12.5778 15.294 18Z",
  0: "M31.2632 9.01332L31.4172 12.0098C31.6106 12.0033 31.8049 12 32 12V9C31.7533 9 31.5077 9.00447 31.2632 9.01332Z",
});

type Frame = keyof typeof snackbarProgressPaths;
export interface SnackbarProps extends Omit<
  NotificationProps,
  "paint" | "message" | "checkmark"
> {
  open: boolean;
  number?: Frame;
  "onUpdate:open"?: (open: false) => void;
}
function countdown(number: Frame) {
  return h(
    "span",
    {
      class: "shlz-notification__source-countdown",
      "data-snackbar-number": number,
      "aria-hidden": "true",
    },
    [
      h("svg", { viewBox: "0 0 64 58" }, [
        h("path", {
          "fill-rule": "evenodd",
          "clip-rule": "evenodd",
          d: snackbarProgressPaths[number],
          fill: "currentColor",
        }),
      ]),
      h("span", String(number)),
    ],
  );
}
const SnackbarImplementation = defineComponent({
  name: "ShlzSnackbar",
  inheritAttrs: false,
  props: {
    ...feedbackProps,
    open: { type: Boolean, required: true },
    number: {
      type: Number as PropType<Frame>,
      default: 5,
      validator: (value: number) => Object.hasOwn(snackbarProgressPaths, value),
    },
  },
  emits: {
    action: (_event: MouseEvent) => true,
    close: (_event: MouseEvent) => true,
    "update:open": (value: boolean) => value === false,
  },
  setup(props, { attrs, emit }) {
    return () =>
      props.open
        ? renderFeedback(
            props,
            attrs,
            (name, event) => {
              if (name === "action") emit("action", event);
              else {
                emit("close", event);
                emit("update:open", false);
              }
            },
            countdown(props.number),
          )
        : null;
  },
});
export const ShlzSnackbar = SnackbarImplementation as unknown as new () => Omit<
  InstanceType<typeof SnackbarImplementation>,
  "$props"
> & { $props: SnackbarProps & VNodeProps };
