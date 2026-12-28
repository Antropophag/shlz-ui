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
} from "vue";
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
      validator: (value) => value.trim().length > 0,
    },
    id: String,
    closeLabel: String,
    backdropClose: Boolean,
  },
  emits: {
    "update:modelValue": (open) => typeof open === "boolean",
    cancel: (event) => event.type === "cancel",
    close: (value) => typeof value === "string",
  },
  slots: Object,
  setup(props, { attrs, emit, expose, slots }) {
    const dialog = ref(null);
    const generatedId = `shlz-drawer-${useId().replaceAll(":", "")}`;
    let controller;
    // Native close is queued. Don't reopen or reset returnValue until the
    // previous cycle's event (including controller focus cleanup) has run.
    let cycle = "idle";
    expose({ dialog });
    const close = (value) => controller?.close(value);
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
    const onCancel = (event) => emit("cancel", event);
    const onClose = () => {
      const node = dialog.value;
      if (!node || node.open || cycle === "idle") return;
      const request = cycle === "active" && props.modelValue;
      cycle = "idle";
      if (request) emit("update:modelValue", false);
      emit("close", node.returnValue);
      void 0;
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
export const ShlzDrawer = DrawerImplementation;
