import { DropdownController } from "@shlz/behaviors";
import {
  defineComponent,
  h,
  onBeforeUnmount,
  onBeforeUpdate,
  onMounted,
  onUpdated,
  ref,
  useId,
  type HTMLAttributes,
  type PropType,
  type SlotsType,
  type VNodeChild,
  type VNodeProps,
} from "vue";

export interface DropdownMenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  current?: boolean;
}

export type DropdownMenuProps = HTMLAttributes & {
  label: string;
  items: readonly DropdownMenuItem[];
  disabled?: boolean;
  onCommand?: (id: string) => void;
  [attribute: `data-${string}`]: unknown;
};

export interface DropdownMenuSlots {
  item?: (scope: { item: DropdownMenuItem }) => VNodeChild;
}

export interface DropdownMenuHandle {
  readonly trigger: HTMLButtonElement | null;
  readonly menu: HTMLElement | null;
}

function validateCommands(label: string, items: readonly DropdownMenuItem[]) {
  if (!label.trim())
    throw new TypeError("ShlzDropdownMenu requires a nonblank label.");
  const ids = new Set<string>();
  for (const item of items) {
    if (!item.id.trim() || ids.has(item.id) || !item.label.trim())
      throw new TypeError(
        "Dropdown menu commands require unique nonblank ids and nonblank labels.",
      );
    ids.add(item.id);
  }
}

const DropdownMenuImplementation = defineComponent({
  name: "ShlzDropdownMenu",
  props: {
    label: { type: String, required: true },
    items: {
      type: Array as PropType<readonly DropdownMenuItem[]>,
      required: true,
    },
    disabled: Boolean,
  },
  emits: { command: (id: string) => typeof id === "string" },
  slots: Object as SlotsType<DropdownMenuSlots>,
  setup(props, { slots, emit, expose }) {
    const root = ref<HTMLElement | null>(null);
    const trigger = ref<HTMLButtonElement | null>(null);
    const menu = ref<HTMLElement | null>(null);
    const menuId = `shlz-dropdown-${useId()}`;
    expose({ trigger, menu });

    let controller: DropdownController | undefined;
    let focused: HTMLButtonElement | null = null;
    onMounted(() => {
      controller = new DropdownController(root.value!);
    });
    onBeforeUnmount(() => {
      controller?.destroy();
      controller = undefined;
    });
    onBeforeUpdate(() => {
      const active = menu.value?.ownerDocument.activeElement;
      focused =
        active instanceof HTMLButtonElement && menu.value?.contains(active)
          ? active
          : null;
    });
    onUpdated(() => {
      const previous = focused;
      focused = null;
      if (!controller?.expanded) return;
      if (controller.trigger.disabled) {
        controller.close();
      } else if (previous) {
        // A keyed move can blur the original node even when its ID survives.
        const target =
          controller.menu.contains(previous) && !previous.disabled
            ? previous
            : controller.menu.querySelector<HTMLButtonElement>(
                'button[role="menuitem"]:enabled',
              );
        target?.focus();
      }
    });

    return () => {
      validateCommands(props.label, props.items);
      const scrollable = props.items.length > 8;
      const commands = props.items.map((item) =>
        h(
          "button",
          {
            key: item.id,
            class: "shlz-dropdown__item",
            role: "menuitem",
            type: "button",
            tabindex: -1,
            disabled: item.disabled,
            "aria-disabled": item.disabled ? "true" : undefined,
            "aria-current": item.current ? "true" : undefined,
            "aria-label": item.label,
            onClick: (event: MouseEvent) => {
              if (
                controller?.expanded &&
                !item.disabled &&
                event.currentTarget instanceof HTMLButtonElement &&
                controller.menu.contains(event.currentTarget)
              )
                emit("command", item.id);
            },
          },
          slots.item?.({ item }) ?? item.label,
        ),
      );
      // Initial SSR attributes stay constant; only the controller toggles them.
      return h(
        "div",
        { ref: root, class: "shlz-dropdown", "data-shlz-dropdown": "" },
        [
          h(
            "button",
            {
              ref: trigger,
              class: "shlz-button shlz-dropdown__trigger",
              type: "button",
              disabled:
                props.disabled || !props.items.some((item) => !item.disabled),
              "aria-controls": menuId,
              "aria-haspopup": "menu",
              "aria-expanded": "false",
              onKeydown: (event: KeyboardEvent) => {
                if (event.key === "Tab" && controller?.expanded)
                  controller.close();
              },
            },
            props.label,
          ),
          h(
            "div",
            {
              ref: menu,
              id: menuId,
              class: [
                "shlz-dropdown__menu",
                { "shlz-dropdown__menu--scrollable": scrollable },
              ],
              role: "menu",
              "aria-label": props.label,
              hidden: true,
            },
            [
              h(
                "div",
                {
                  class: scrollable
                    ? "shlz-dropdown__scroll-region"
                    : undefined,
                },
                commands,
              ),
              scrollable &&
                h("span", {
                  class: "shlz-dropdown__scrollbar",
                  "aria-hidden": "true",
                }),
            ],
          ),
        ],
      );
    };
  },
});

export const ShlzDropdownMenu =
  DropdownMenuImplementation as unknown as new () => Omit<
    InstanceType<typeof DropdownMenuImplementation>,
    "$props"
  > & { $props: DropdownMenuProps & VNodeProps } & DropdownMenuHandle;
