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
} from "vue";

export type DialogProps = Omit<
  HTMLAttributes,
  | "role"
  | "aria-label"
  | "aria-labelledby"
  | "aria-modal"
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

export interface DialogHandle {
  readonly dialog: HTMLDialogElement | null;
}

export type DialogSlot = (props: {
  close: (value?: string) => void;
}) => VNodeChild;
export interface DialogSlots {
  default?: DialogSlot;
  footer?: DialogSlot;
}

interface DialogController {
  open(): void;
  close(value?: string): void;
  destroy(): void;
}

type DialogControllerConstructor = new (
  dialog: HTMLDialogElement,
) => DialogController;

interface DialogComponentOptions {
  name: string;
  prefix: "modal" | "drawer";
  Controller: DialogControllerConstructor;
}

export function defineDialogComponent({
  name,
  prefix,
  Controller,
}: DialogComponentOptions) {
  const reserved = new RegExp(
    `^[.^]?(?:open|closedby|role|aria-?(?:label|labelledby|modal|hidden)|hidden|inert|data-shlz-${prefix}(?:-.*)?|innerHTML|textContent)$`,
    "i",
  );
  const block = `shlz-${prefix}`;

  return defineComponent({
    name,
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
    slots: Object as SlotsType<DialogSlots>,
    setup(props, { attrs, emit, expose, slots }) {
      const dialog = ref<HTMLDialogElement | null>(null);
      const generatedId = `${block}-${useId()!.replaceAll(":", "")}`;
      let controller: DialogController | undefined;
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
        controller = new Controller(node);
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
            class: block,
            "aria-labelledby": titleId,
            [`data-${block}`]: "",
            [`data-${block}-backdrop-close`]: props.backdropClose
              ? ""
              : undefined,
          }),
          h("div", { class: `${block}__surface` }, [
            h("header", { class: `${block}__header` }, [
              h("h2", { id: titleId, class: `${block}__title` }, props.title),
              props.closeLabel?.trim() &&
                h(
                  "button",
                  {
                    class: `${block}__close`,
                    type: "button",
                    "aria-label": props.closeLabel,
                    [`data-${block}-close`]: "",
                  },
                  "×",
                ),
            ]),
            h(
              "div",
              { class: `${block}__body` },
              slots.default?.({ close }) ?? undefined,
            ),
            slots.footer &&
              h(
                "footer",
                { class: `${block}__footer` },
                slots.footer({ close }) ?? undefined,
              ),
          ]),
        );
      };
    },
  });
}
