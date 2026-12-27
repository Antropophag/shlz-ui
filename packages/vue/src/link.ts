import {
  defineComponent,
  h,
  ref,
  type AnchorHTMLAttributes,
  type VNodeProps,
} from "vue";

export type LinkProps = Omit<
  AnchorHTMLAttributes,
  "href" | "role" | "aria-disabled"
> & {
  href: string | null;
};

export interface LinkHandle {
  readonly element: HTMLAnchorElement | HTMLSpanElement | null;
}

const LinkImplementation = defineComponent({
  name: "ShlzLink",
  inheritAttrs: false,
  props: { href: { type: [String, null], required: true } },
  setup(props, { attrs, slots, expose }) {
    const element = ref<HTMLAnchorElement | HTMLSpanElement | null>(null);
    expose({ element });
    return () => {
      const content = slots.default?.();
      if (props.href?.trim()) {
        return h(
          "a",
          {
            ...attrs,
            ref: element,
            href: props.href,
            class: ["shlz-link", attrs.class],
            role: undefined,
            disabled: undefined,
            "aria-disabled": undefined,
          },
          content,
        );
      }
      // An unavailable destination must not inherit anchor handlers or focusability.
      const dataAttrs = Object.fromEntries(
        Object.entries(attrs).filter(([key]) => key.startsWith("data-")),
      );
      return h(
        "span",
        {
          ...dataAttrs,
          ref: element,
          id: attrs.id,
          style: attrs.style,
          class: ["shlz-link", "shlz-link--disabled", attrs.class],
        },
        content,
      );
    };
  },
});

export const ShlzLink = LinkImplementation as unknown as new () => Omit<
  InstanceType<typeof LinkImplementation>,
  "$props"
> & { $props: LinkProps & VNodeProps } & LinkHandle;
