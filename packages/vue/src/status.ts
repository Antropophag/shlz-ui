import { defineComponent, h, ref, type PropType, type VNodeProps } from "vue";

export type StatusPaint =
  | "blue"
  | "green"
  | "bright-green"
  | "source-blue"
  | "orange"
  | "purple"
  | "cyan"
  | "pink"
  | "neutral";

export interface StatusProps {
  text: string;
  paint?: StatusPaint;
}

export interface StatusHandle {
  readonly element: HTMLSpanElement | null;
}

const StatusImplementation = defineComponent({
  name: "ShlzStatus",
  inheritAttrs: false,
  props: {
    text: { type: String, required: true },
    paint: {
      type: String as PropType<StatusPaint>,
      default: "blue",
    },
  },
  setup(props, { attrs, expose }) {
    const element = ref<HTMLSpanElement | null>(null);
    expose({ element });
    return () => {
      const rootAttributes = Object.fromEntries(
        Object.entries(attrs).filter(
          ([key]) => ["id", "style"].includes(key) || key.startsWith("data-"),
        ),
      );
      return h(
        "span",
        {
          ...rootAttributes,
          ref: element,
          class: [
            "shlz-status",
            props.paint !== "blue" && `shlz-status--${props.paint}`,
            attrs.class,
          ],
        },
        props.text,
      );
    };
  },
});

export const ShlzStatus = StatusImplementation as unknown as new () => Omit<
  InstanceType<typeof StatusImplementation>,
  "$props"
> & { $props: StatusProps & VNodeProps } & StatusHandle;
