import { TooltipController } from "@shlz/behaviors";
import {
  Comment,
  Fragment,
  Text,
  cloneVNode,
  defineComponent,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  useId,
  watch,
  type PropType,
  type SlotsType,
  type VNode,
} from "vue";

export type TooltipPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "right"
  | "right-start"
  | "right-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end";

export interface TooltipProps {
  content: string;
  placement?: TooltipPlacement;
  openDelay?: number;
  closeDelay?: number;
  offset?: number;
  multiline?: boolean;
}

type NonNegative<Value> = Value extends number
  ? `${Value}` extends `-${string}`
    ? never
    : Value
  : Value;

/** Preserve numeric literals for compile-time range checks before Vue widens props. */
export function defineTooltipProps<const T extends TooltipProps>(
  props: T & {
    [K in "openDelay" | "closeDelay" | "offset"]?: NonNegative<T[K]>;
  },
): T {
  return props;
}

const placements = new Set<TooltipPlacement>([
  "top",
  "top-start",
  "top-end",
  "right",
  "right-start",
  "right-end",
  "bottom",
  "bottom-start",
  "bottom-end",
  "left",
  "left-start",
  "left-end",
]);

function isNonNegativeFinite(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

function oneTrigger(nodes: VNode | VNode[] | undefined): VNode | undefined {
  const candidates = nodes ?? [];
  const meaningful = (
    Array.isArray(candidates) ? candidates : [candidates]
  ).filter(
    (node) =>
      node.type !== Comment &&
      !(node.type === Text && String(node.children ?? "").trim() === ""),
  );
  if (
    meaningful?.length !== 1 ||
    meaningful[0].type === Fragment ||
    typeof meaningful[0].type === "symbol"
  ) {
    console.warn(
      "ShlzTooltip requires exactly one element or single-root Vue component in its default slot.",
    );
    return undefined;
  }
  return meaningful[0];
}

export const ShlzTooltip = defineComponent({
  name: "ShlzTooltip",
  inheritAttrs: false,
  slots: Object as SlotsType<{ default: () => VNode }>,
  props: {
    content: {
      type: String,
      required: true,
      validator: (value: string) => value.trim().length > 0,
    },
    placement: {
      type: String as PropType<TooltipPlacement>,
      default: "top",
      validator: (value: TooltipPlacement) => placements.has(value),
    },
    openDelay: {
      type: Number,
      default: 400,
      validator: isNonNegativeFinite,
    },
    closeDelay: {
      type: Number,
      default: 100,
      validator: isNonNegativeFinite,
    },
    offset: { type: Number, default: 8, validator: isNonNegativeFinite },
    multiline: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    const surface = ref<HTMLElement | null>(null);
    const tooltipId = `shlz-tooltip-${useId()!.replaceAll(":", "")}`;
    let controller: TooltipController | undefined;
    let trigger: HTMLElement | undefined;

    function destroy(): void {
      controller?.destroy();
      controller = undefined;
      trigger = undefined;
    }

    function bind(): void {
      const nextTrigger = surface.value?.previousElementSibling;
      if (
        !(nextTrigger instanceof HTMLElement) ||
        nextTrigger.dataset.shlzTooltipTrigger !== tooltipId
      ) {
        destroy();
        console.warn(
          "ShlzTooltip trigger must resolve to one attribute-forwarding HTML element.",
        );
        return;
      }
      if (nextTrigger === trigger && controller) return;
      destroy();
      trigger = nextTrigger;
      controller = new TooltipController(nextTrigger);
    }

    onMounted(bind);
    onUpdated(bind);
    onBeforeUnmount(destroy);
    watch(
      () => [props.content, props.placement, props.offset, props.multiline],
      () => void nextTick(() => void controller?.updatePosition()),
    );

    return () => {
      const triggerNode = oneTrigger(slots.default?.());
      if (!triggerNode) return null;
      const auditId = attrs["data-component-audit-id"];
      const triggerAttrs = Object.fromEntries(
        Object.entries(attrs).filter(
          ([name]) => name !== "data-component-audit-id",
        ),
      );
      return [
        cloneVNode(triggerNode, {
          ...triggerAttrs,
          "data-shlz-tooltip-trigger": tooltipId,
          "data-shlz-tooltip-placement": props.placement,
          "data-shlz-tooltip-open-delay": String(props.openDelay),
          "data-shlz-tooltip-close-delay": String(props.closeDelay),
          "data-shlz-tooltip-offset": String(props.offset),
        }),
        h(
          "span",
          {
            ref: surface,
            id: tooltipId,
            class: [
              "shlz-tooltip",
              props.multiline && "shlz-tooltip--multiline",
            ],
            role: "tooltip",
            "data-shlz-tooltip": "",
            "data-component-audit-id": auditId,
            hidden: true,
          },
          [
            props.content,
            h("span", {
              class: "shlz-tooltip__arrow",
              "aria-hidden": "true",
            }),
          ],
        ),
      ];
    };
  },
});
