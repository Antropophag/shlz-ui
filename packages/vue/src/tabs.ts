import {
  defineComponent,
  h,
  mergeProps,
  ref,
  useId,
  type HTMLAttributes,
  type PropType,
  type SlotsType,
  type VNodeChild,
  type VNodeProps,
} from "vue";

export type TabsVariant = "underline" | "pill" | "boxed";

export interface TabsItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export type TabsProps = Omit<HTMLAttributes, "aria-label"> & {
  items: readonly TabsItem[];
  modelValue: string;
  ariaLabel: string;
  variant?: TabsVariant;
  "onUpdate:modelValue"?: (id: string) => void;
  [attribute: `data-${string}`]: unknown;
};

export interface TabsHandle {
  readonly element: HTMLElement | null;
}

interface TabsSlotScope {
  item: TabsItem;
  selected: boolean;
}

interface TabsSlots {
  tab?: (scope: TabsSlotScope) => VNodeChild;
  default?: (scope: TabsSlotScope) => VNodeChild;
}

function validateTabs(
  items: readonly TabsItem[],
  modelValue: string,
  ariaLabel: string,
): void {
  if (ariaLabel.trim().length === 0)
    throw new TypeError("ShlzTabs requires a nonblank ariaLabel.");
  if (items.length === 0)
    throw new TypeError("ShlzTabs requires at least one item.");
  const identities = new Set<string>();
  for (const item of items) {
    if (item.id.trim().length === 0)
      throw new TypeError("Every ShlzTabs item requires a nonblank id.");
    if (identities.has(item.id))
      throw new TypeError(
        `ShlzTabs item id ${JSON.stringify(item.id)} is duplicated.`,
      );
    identities.add(item.id);
    if (item.label.trim().length === 0)
      throw new TypeError(
        `ShlzTabs item ${JSON.stringify(item.id)} requires a nonblank label.`,
      );
  }
  if (!items.some((item) => !item.disabled))
    throw new TypeError("ShlzTabs requires at least one enabled item.");
  const selected = items.find((item) => item.id === modelValue);
  if (!selected || selected.disabled)
    throw new TypeError(
      "ShlzTabs modelValue must identify an enabled item in items.",
    );
}

function identityToken(value: string): string {
  return Array.from(value, (character) =>
    character.codePointAt(0)!.toString(16),
  ).join("-");
}

const TabsImplementation = defineComponent({
  name: "ShlzTabs",
  inheritAttrs: false,
  props: {
    items: {
      type: Array as PropType<readonly TabsItem[]>,
      required: true,
    },
    modelValue: { type: String, required: true },
    ariaLabel: {
      type: String,
      required: true,
      validator: (value: string) => value.trim().length > 0,
    },
    variant: {
      type: String as PropType<TabsVariant>,
      default: "underline",
    },
  },
  emits: {
    "update:modelValue": (id: string) => typeof id === "string",
  },
  slots: Object as SlotsType<TabsSlots>,
  setup(props, { attrs, emit, expose, slots }) {
    const element = ref<HTMLElement | null>(null);
    const instanceId = useId();
    expose({ element });

    const requestSelection = (item: TabsItem): void => {
      if (!item.disabled && item.id !== props.modelValue)
        emit("update:modelValue", item.id);
    };

    const move = (event: KeyboardEvent, item: TabsItem): void => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
        return;
      const enabled = props.items.filter((candidate) => !candidate.disabled);
      const current = enabled.findIndex(
        (candidate) => candidate.id === item.id,
      );
      if (current < 0) return;
      event.preventDefault();
      const destination =
        event.key === "Home"
          ? enabled[0]
          : event.key === "End"
            ? enabled.at(-1)
            : enabled[
                (current +
                  (event.key === "ArrowRight" ? 1 : -1) +
                  enabled.length) %
                  enabled.length
              ];
      if (!destination) return;
      const destinationId = `${instanceId}-tab-${identityToken(destination.id)}`;
      const root = element.value;
      const tab = root
        ? Array.from(
            root.querySelectorAll<HTMLButtonElement>("[role='tab']"),
          ).find((candidate) => candidate.id === destinationId)
        : null;
      tab?.focus();
      requestSelection(destination);
    };

    return () => {
      validateTabs(props.items, props.modelValue, props.ariaLabel);
      const { class: className, style, ...native } = attrs;
      const relationships = props.items.map((item) => {
        const token = identityToken(item.id);
        return {
          item,
          tabId: `${instanceId}-tab-${token}`,
          panelId: `${instanceId}-panel-${token}`,
        };
      });
      return h(
        "div",
        mergeProps(native, {
          ref: element,
          class: [
            "shlz-tabs",
            props.variant !== "underline" && `shlz-tabs--${props.variant}`,
            className,
          ],
          style,
        }),
        [
          h(
            "div",
            {
              class: "shlz-tabs__list",
              role: "tablist",
              "aria-label": props.ariaLabel,
              "aria-orientation": "horizontal",
            },
            relationships.map(({ item, tabId, panelId }) => {
              const selected = item.id === props.modelValue;
              return h(
                "button",
                {
                  key: item.id,
                  id: tabId,
                  class: "shlz-tabs__tab",
                  type: "button",
                  role: "tab",
                  disabled: item.disabled || undefined,
                  "aria-disabled": item.disabled ? "true" : undefined,
                  "aria-selected": String(selected),
                  "aria-controls": panelId,
                  "aria-label": item.label,
                  tabindex: selected ? 0 : -1,
                  onClick: () => requestSelection(item),
                  onKeydown: (event: KeyboardEvent) => move(event, item),
                },
                slots.tab?.({ item, selected }) ?? item.label,
              );
            }),
          ),
          ...relationships.map(({ item, tabId, panelId }) => {
            const selected = item.id === props.modelValue;
            const content = slots.default?.({ item, selected });
            return h(
              "div",
              {
                key: item.id,
                id: panelId,
                class: "shlz-tabs__panel",
                role: "tabpanel",
                "aria-labelledby": tabId,
                hidden: !selected,
              },
              content == null ? [] : [content],
            );
          }),
        ],
      );
    };
  },
});

export const ShlzTabs = TabsImplementation as unknown as new () => Omit<
  InstanceType<typeof TabsImplementation>,
  "$props"
> & { $props: TabsProps & VNodeProps } & TabsHandle;
