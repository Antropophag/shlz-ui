import { DrawerController } from "@shlz/behaviors";
import {
  defineComponent,
  h,
  mergeProps,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  watch,
  type HTMLAttributes,
  type SlotsType,
  type VNodeChild,
  type VNodeProps,
} from "vue";

export type DrawerProps = Omit<
  HTMLAttributes,
  | "role"
  | "aria-label"
  | "aria-labelledby"
  | "aria-drawer"
  | "aria-hidden"
  | "hidden"
  | "inert"
  | "innerHTML"
  | "textContent"
  | "onClose"
  | "onCancel"
> & {
  modelValue: boolean;
  title: string;
  closeLabel?: string;
  backdropClose?: boolean;
  "onUpdate:modelValue"?: (open: boolean) => void;
  onCancel?: (event: Event) => void;
  onClose?: (returnValue: string) => void;
};

export interface DrawerHandle {
  readonly dialog: HTMLDialogElement | null;
}

type DrawerSlot = (props: { close: (value?: string) => void }) => VNodeChild;
export interface DrawerSlots {
  default?: DrawerSlot;
  footer?: DrawerSlot;
}

const reserved =
  /^[.^]?(?:open|closedby|role|aria-?(?:label|labelledby|drawer|hidden)|hidden|inert|data-shlz-drawer(?:-.*)?|innerHTML|textContent)$/i;

const DrawerImplementation = defineComponent({
  name: "ShlzDrawer",
  inheritAttrs: false,
  props: {
    modelValue: { type: Boolean, required: true },
    title: {
      type: String,
      required: true,
      validator: (value: string) => value.trim().length > 0,
    },
    id: String,
    closeLabel: String,
    backdropClose: Boolean,
  },
  emits: {
    "update:modelValue": (open: boolean) => typeof open === "boolean",
    cancel: (event: Event) => event.type === "cancel",
    close: (value: string) => typeof value === "string",
  },
  slots: Object as SlotsType<DrawerSlots>,
  setup(props, { attrs, emit, expose, slots }) {
    const dialog = ref<HTMLDialogElement | null>(null);
    const generatedId = `shlz-drawer-${useId().replaceAll(":", "")}`;
    let controller: DrawerController | undefined;
    // Native close is queued. Don't reopen or reset returnValue until the
    // previous cycle's event (including controller focus cleanup) has run.
    let cycle: "idle" | "active" | "model-close" = "idle";
    expose({ dialog });

    const close = (value?: string) => controller?.close(value);
    const reconcile = () => {
      if (!controller) return;
      if (props.modelValue && cycle === "idle") {
        cycle = "active";
        controller.open();
      } else if (!props.modelValue && dialog.value?.open) {
        cycle = "model-close";
        controller.close();
      }
    };
    const onCancel = (event: Event) => emit("cancel", event);
    const onClose = () => {
      const node = dialog.value;
      if (!node || node.open || cycle === "idle") return;
      const request = cycle === "active" && props.modelValue;
      cycle = "idle";
      if (request) emit("update:modelValue", false);
      emit("close", node.returnValue);
      void nextTick(reconcile);
    };

    onMounted(() => {
      const node = dialog.value;
      if (!node) return;
      controller = new DrawerController(node);
      node.addEventListener("cancel", onCancel);
      node.addEventListener("close", onClose);
      reconcile();
    });
    watch(() => props.modelValue, reconcile, { flush: "post" });
    onBeforeUnmount(() => {
      dialog.value?.removeEventListener("cancel", onCancel);
      dialog.value?.removeEventListener("close", onClose);
      controller?.destroy();
      controller = undefined;
    });

    return () => {
      const id = props.id?.trim() || generatedId;
      const titleId = `${id}-title`;
      const forwarded = Object.fromEntries(
        Object.entries(attrs).filter(([key]) => !reserved.test(key)),
      );
      return h(
        "dialog",
        mergeProps(forwarded, {
          ref: dialog,
          id,
          class: "shlz-drawer",
          "aria-labelledby": titleId,
          "data-shlz-drawer": "",
          "data-shlz-drawer-backdrop-close": props.backdropClose
            ? ""
            : undefined,
        }),
        h("div", { class: "shlz-drawer__surface" }, [
          h("header", { class: "shlz-drawer__header" }, [
            h("h2", { id: titleId, class: "shlz-drawer__title" }, props.title),
            props.closeLabel?.trim() &&
              h(
                "button",
                {
                  class: "shlz-drawer__close",
                  type: "button",
                  "aria-label": props.closeLabel,
                  "data-shlz-drawer-close": "",
                },
                "×",
              ),
          ]),
          h(
            "div",
            { class: "shlz-drawer__body" },
            slots.default?.({ close }) ?? undefined,
          ),
          slots.footer &&
            h(
              "footer",
              { class: "shlz-drawer__footer" },
              slots.footer({ close }) ?? undefined,
            ),
        ]),
      );
    };
  },
});

type DrawerInstance = Omit<
  InstanceType<typeof DrawerImplementation>,
  "$props"
> & {
  $props: DrawerProps & VNodeProps;
  $slots: DrawerSlots;
} & DrawerHandle;

export const ShlzDrawer = DrawerImplementation as typeof DrawerImplementation &
  (new () => DrawerInstance);
