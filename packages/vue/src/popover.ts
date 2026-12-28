import { PopoverController } from "@shlz/behaviors";
import {
  defineComponent,
  h,
  mergeProps,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  useId,
  watch,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type PropType,
  type SlotsType,
  type VNodeChild,
  type VNodeProps,
} from "vue";

export const popoverPlacements = [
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
] as const;

export type PopoverPlacement = (typeof popoverPlacements)[number];

type OwnedTriggerAttribute =
  | "type"
  | "disabled"
  | "aria-controls"
  | "aria-expanded"
  | "data-shlz-popover-trigger"
  | "data-shlz-popover-placement"
  | "data-shlz-popover-offset";

export type PopoverTriggerAttrs = Omit<
  ButtonHTMLAttributes,
  OwnedTriggerAttribute
>;

export type PopoverProps = Omit<HTMLAttributes, "hidden"> & {
  modelValue: boolean;
  "onUpdate:modelValue"?: (expanded: boolean) => void;
  placement?: PopoverPlacement;
  offset?: number;
  disabled?: boolean;
  arrow?: boolean;
  panelId?: string;
  triggerAttrs?: PopoverTriggerAttrs;
};

export interface PopoverHandle {
  readonly trigger: HTMLButtonElement | null;
  readonly panel: HTMLElement | null;
}

export interface PopoverSlots {
  trigger?: (props: { expanded: boolean }) => VNodeChild;
  default?: (props: { close: () => void }) => VNodeChild;
}

function normalizedPlacement(value: unknown): PopoverPlacement {
  return popoverPlacements.includes(value as PopoverPlacement)
    ? (value as PopoverPlacement)
    : "bottom";
}

function normalizedOffset(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : 8;
}

const PopoverImplementation = defineComponent({
  name: "ShlzPopover",
  inheritAttrs: false,
  props: {
    modelValue: { type: Boolean, required: true },
    placement: {
      type: String as PropType<PopoverPlacement>,
      default: "bottom",
    },
    offset: { type: Number, default: 8 },
    disabled: { type: Boolean, default: false },
    arrow: { type: Boolean, default: true },
    panelId: String,
    triggerAttrs: Object as PropType<PopoverTriggerAttrs>,
  },
  emits: {
    "update:modelValue": (expanded: boolean) => typeof expanded === "boolean",
  },
  slots: Object as SlotsType<PopoverSlots>,
  setup(props, { attrs, emit, expose, slots }) {
    const trigger = ref<HTMLButtonElement | null>(null);
    const panel = ref<HTMLElement | null>(null);
    const generatedId = `shlz-popover-${useId().replaceAll(":", "")}`;
    // Seed SSR and hydration only. Later DOM transitions must go through
    // the controller so positioning and the active Escape stack stay in sync.
    const initiallyExpanded = props.modelValue;
    let controller: PopoverController | undefined;
    let reconciling = false;

    expose({ trigger, panel });

    const reconcile = () => {
      if (!controller || controller.expanded === props.modelValue) return;
      reconciling = true;
      if (props.modelValue) controller.open();
      else controller.close();
      reconciling = false;
    };

    const request = (expanded: boolean) => {
      if (reconciling || expanded === props.modelValue) return;
      emit("update:modelValue", expanded);
      void nextTick(reconcile);
    };

    const close = () => {
      if (!controller?.expanded) return;
      controller.close({ restoreFocus: true });
    };

    onMounted(() => {
      if (!trigger.value) return;
      controller = new PopoverController(trigger.value, {
        onExpandedChange: request,
      });
      reconcile();
    });

    onBeforeUnmount(() => {
      reconciling = true;
      controller?.destroy();
      controller = undefined;
      reconciling = false;
    });

    watch(
      () => props.modelValue,
      () => void nextTick(reconcile),
    );
    watch(
      () => [props.placement, props.offset] as const,
      () => void nextTick(() => controller?.updatePosition()),
    );
    onUpdated(() => void controller?.updatePosition());

    return () => {
      const id = props.panelId || generatedId;
      const placement = normalizedPlacement(props.placement);
      const offset = normalizedOffset(props.offset);
      const { class: panelClass, style: panelStyle, ...panelAttrs } = attrs;
      const {
        class: triggerClass,
        style: triggerStyle,
        ...triggerAttrs
      } = props.triggerAttrs ?? {};

      return [
        h(
          "button",
          mergeProps(triggerAttrs, {
            ref: trigger,
            class: triggerClass,
            style: triggerStyle,
            type: "button",
            disabled: props.disabled,
            "aria-controls": id,
            "aria-expanded": String(initiallyExpanded),
            "data-shlz-popover-trigger": id,
            "data-shlz-popover-placement": placement,
            "data-shlz-popover-offset": String(offset),
          }),
          slots.trigger?.({ expanded: props.modelValue }) ?? undefined,
        ),
        h(
          "div",
          {
            ...panelAttrs,
            ref: panel,
            id,
            class: ["shlz-popover", panelClass],
            style: panelStyle,
            hidden: !initiallyExpanded,
            "data-shlz-popover": "",
          },
          [
            props.arrow &&
              h("span", {
                class: "shlz-popover__arrow",
                "aria-hidden": "true",
              }),
            slots.default?.({ close }),
          ],
        ),
      ];
    };
  },
});

type PopoverInstance = Omit<
  InstanceType<typeof PopoverImplementation>,
  "$props"
> & {
  $props: PopoverProps & VNodeProps;
  $slots: PopoverSlots;
} & PopoverHandle;

export const ShlzPopover =
  PopoverImplementation as typeof PopoverImplementation &
    (new () => PopoverInstance);
