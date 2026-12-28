import {
  defineComponent,
  h,
  type HTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";

export type TagVariant = "filled" | "outlined";

export type TagProps = {
  variant?: TagVariant;
  id?: string;
  class?: HTMLAttributes["class"];
  style?: HTMLAttributes["style"];
} & { [key: `data-${string}`]: unknown };

const TagImplementation = defineComponent({
  name: "ShlzTag",
  inheritAttrs: false,
  props: {
    variant: {
      type: String as PropType<TagVariant>,
      default: "filled",
    },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const rootAttributes = Object.fromEntries(
        Object.entries(attrs).filter(
          ([key]) =>
            key === "id" ||
            key === "style" ||
            key === "class" ||
            key.startsWith("data-"),
        ),
      );

      return h(
        "span",
        {
          ...rootAttributes,
          class: [
            "shlz-tag",
            props.variant === "outlined" && "shlz-tag--outlined",
            attrs.class,
          ],
        },
        slots.default?.(),
      );
    };
  },
});

export const ShlzTag = TagImplementation as unknown as new () => Omit<
  InstanceType<typeof TagImplementation>,
  "$props"
> & { $props: TagProps & VNodeProps };
