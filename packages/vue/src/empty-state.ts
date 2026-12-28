import {
  Comment,
  Fragment,
  Text,
  defineComponent,
  h,
  isVNode,
  ref,
  type HTMLAttributes,
  type PropType,
  type SlotsType,
  type VNode,
  type VNodeChild,
} from "vue";

export type EmptyStateVariant = "fluid" | "simple" | "customize" | "basic";
export type EmptyStateHeadingLevel = 2 | 3 | 4 | 5 | 6;

export interface EmptyStateProps extends HTMLAttributes {
  [attribute: `data-${string}`]: unknown;
  variant?: EmptyStateVariant;
  headingLevel?: EmptyStateHeadingLevel;
  visualLabel?: string;
}

export interface EmptyStateSlots {
  visual?: () => VNode[];
  title?: () => VNode[];
  description?: () => VNode[];
  actions?: () => VNode[];
}

export interface EmptyStateHandle {
  readonly element: HTMLDivElement | null;
}

const hasRenderableContent = (node: VNodeChild): boolean => {
  if (Array.isArray(node)) return node.some(hasRenderableContent);
  if (!isVNode(node))
    return typeof node === "string" ? node.trim().length > 0 : node != null;
  if (node.type === Comment) return false;
  if (node.type === Text)
    return typeof node.children === "string" && node.children.trim().length > 0;
  if (node.type === Fragment)
    return (
      Array.isArray(node.children) && node.children.some(hasRenderableContent)
    );
  return true;
};

const renderSlot = (slot: (() => VNode[]) | undefined) => {
  const content = slot?.() ?? [];
  return content.some(hasRenderableContent) ? content : undefined;
};

const EmptyStateImplementation = defineComponent({
  name: "ShlzEmptyState",
  inheritAttrs: false,
  props: {
    variant: {
      type: String as PropType<EmptyStateVariant>,
      default: "fluid",
    },
    headingLevel: {
      type: Number as PropType<EmptyStateHeadingLevel>,
      default: 2,
    },
    visualLabel: String,
  },
  slots: Object as SlotsType<EmptyStateSlots>,
  setup(props, { attrs, expose, slots }) {
    const element = ref<HTMLDivElement | null>(null);
    expose({ element });

    return () => {
      const visual = renderSlot(slots.visual);
      const title = renderSlot(slots.title);
      const description = renderSlot(slots.description);
      const actions = renderSlot(slots.actions);
      const visualLabel = props.visualLabel?.trim();

      return h(
        "div",
        {
          ...attrs,
          ref: element,
          class: [
            "shlz-empty-state",
            props.variant !== "fluid" && `shlz-empty-state--${props.variant}`,
            attrs.class,
          ],
        },
        [
          visual &&
            h(
              "span",
              {
                class: "shlz-empty-state__visual",
                ...(visualLabel
                  ? { role: "img", "aria-label": visualLabel }
                  : { "aria-hidden": "true" }),
              },
              visual,
            ),
          title &&
            h(
              `h${props.headingLevel}`,
              { class: "shlz-empty-state__title" },
              title,
            ),
          description &&
            h("p", { class: "shlz-empty-state__description" }, description),
          actions && h("div", { class: "shlz-empty-state__actions" }, actions),
        ],
      );
    };
  },
});

export const ShlzEmptyState = EmptyStateImplementation;
