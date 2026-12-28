import {
  defineComponent,
  h,
  ref,
  type HTMLAttributes,
  type PropType,
  type SlotsType,
  type VNodeChild,
  type VNodeProps,
} from "vue";

type OwnedTableAttribute = "role" | "innerHTML" | "textContent";

export type TableProps = Omit<HTMLAttributes, OwnedTableAttribute> & {
  caption: string;
  [attribute: `data-${string}`]: string | number | boolean | undefined;
};

export interface TableSlots {
  head?: () => VNodeChild;
  default?: () => VNodeChild;
}

export interface TableHandle {
  readonly element: HTMLTableElement | null;
}

const TableImplementation = defineComponent({
  name: "ShlzTable",
  inheritAttrs: false,
  props: {
    caption: { type: String, required: true },
  },
  slots: Object as SlotsType<TableSlots>,
  setup(props, { attrs, expose, slots }) {
    const element = ref<HTMLTableElement | null>(null);
    expose({ element });

    return () => {
      const { role, innerHTML, textContent, ...tableAttrs } = attrs;
      void role;
      void innerHTML;
      void textContent;
      return h(
        "div",
        {
          class: "shlz-table-wrap",
          tabindex: 0,
          role: "region",
          "aria-label": props.caption,
        },
        [
          h(
            "table",
            {
              ...tableAttrs,
              ref: element,
              class: ["shlz-table", attrs.class],
            },
            [
              h("caption", props.caption),
              h("thead", { class: "shlz-table__head" }, slots.head?.() ?? []),
              h("tbody", slots.default?.() ?? []),
            ],
          ),
        ],
      );
    };
  },
});

type TableInstance = Omit<
  InstanceType<typeof TableImplementation>,
  "$props"
> & {
  $props: TableProps & VNodeProps;
  $slots: TableSlots;
} & TableHandle;

export const ShlzTable = TableImplementation as typeof TableImplementation &
  (new () => TableInstance);
