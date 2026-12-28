import {
  defineComponent,
  h,
  ref,
  type HTMLAttributes,
  type PropType,
  type VNodeProps,
} from "vue";

import { ShlzIcon } from "./index.js";

export type PaginationPageValue = string | number;

export type PaginationItem =
  | {
      kind: "page";
      value: PaginationPageValue;
      href: string;
      label?: string;
    }
  | { kind: "ellipsis"; key: string };

export type PaginationDirection =
  { href: string; label: string } | { href: null; unavailableLabel: string };

export interface PaginationProps extends Pick<
  HTMLAttributes,
  "id" | "class" | "style"
> {
  [attribute: `data-${string}`]: string | number | boolean | undefined;
  label: string;
  spriteUrl: string;
  current: PaginationPageValue;
  items: readonly PaginationItem[];
  previous: PaginationDirection;
  next: PaginationDirection;
}

export type PaginationNavigate =
  | {
      kind: "page";
      value: PaginationPageValue;
      href: string;
      event: MouseEvent;
    }
  | { kind: "previous" | "next"; href: string; event: MouseEvent };

export interface PaginationHandle {
  readonly element: HTMLElement | null;
}

const isDevelopment =
  (
    globalThis as typeof globalThis & {
      process?: { env?: { NODE_ENV?: string } };
    }
  ).process?.env?.NODE_ENV !== "production";

function validateItems(props: PaginationProps, problems: string[]) {
  const identities = new Set<string>();
  let currentMatches = 0;
  for (const item of props.items) {
    const identity =
      item.kind === "page"
        ? `${typeof item.value}:${String(item.value)}`
        : `ellipsis:${item.key}`;
    if (identities.has(identity))
      problems.push(`duplicate item identity ${JSON.stringify(identity)}`);
    identities.add(identity);
    if (item.kind === "page") {
      if (!item.href.trim())
        problems.push(`page ${JSON.stringify(item.value)} has a blank href`);
      if (item.value === props.current) currentMatches++;
    } else if (!item.key.trim())
      problems.push("ellipsis key must not be blank");
  }
  if (currentMatches !== 1)
    problems.push(
      `current must match exactly one page; found ${currentMatches}`,
    );
}

function validate(props: PaginationProps) {
  if (!isDevelopment) return;
  const problems: string[] = [];
  if (!props.label.trim()) problems.push("label must not be blank");
  if (!props.spriteUrl.trim()) problems.push("spriteUrl must not be blank");
  validateItems(props, problems);
  for (const [name, direction] of [
    ["previous", props.previous],
    ["next", props.next],
  ] as const) {
    const text =
      direction.href === null ? direction.unavailableLabel : direction.label;
    if (!text.trim()) problems.push(`${name} label must not be blank`);
    if (direction.href !== null && !direction.href.trim())
      problems.push(`${name} href must not be blank`);
  }
  if (problems.length) console.warn(`[ShlzPagination] ${problems.join("; ")}`);
}

const PaginationImplementation = defineComponent({
  name: "ShlzPagination",
  inheritAttrs: false,
  props: {
    label: { type: String, required: true },
    spriteUrl: { type: String, required: true },
    current: {
      type: [String, Number] as PropType<PaginationPageValue>,
      required: true,
    },
    items: {
      type: Array as PropType<readonly PaginationItem[]>,
      required: true,
    },
    previous: { type: Object as PropType<PaginationDirection>, required: true },
    next: { type: Object as PropType<PaginationDirection>, required: true },
  },
  emits: {
    navigate: (payload: PaginationNavigate) =>
      payload.event instanceof MouseEvent,
  },
  setup(props, { attrs, emit, expose }) {
    const element = ref<HTMLElement | null>(null);
    expose({ element });
    const icon = (name: "arrow-left-md" | "arrow-right-md") =>
      h(ShlzIcon, {
        class: "shlz-pagination__icon",
        name,
        spriteUrl: props.spriteUrl,
      });
    const direction = (kind: "previous" | "next", value: PaginationDirection) =>
      h("li", { key: kind }, [
        value.href === null
          ? h(
              "span",
              {
                class: [
                  "shlz-pagination__item",
                  "shlz-pagination__item--disabled",
                ],
                "aria-disabled": "true",
              },
              [
                icon(kind === "previous" ? "arrow-left-md" : "arrow-right-md"),
                h(
                  "span",
                  { class: "shlz-visually-hidden" },
                  value.unavailableLabel,
                ),
              ],
            )
          : h(
              "a",
              {
                class: "shlz-pagination__item",
                href: value.href,
                "aria-label": value.label,
                onClick: (event: MouseEvent) =>
                  emit("navigate", { kind, href: value.href, event }),
              },
              [icon(kind === "previous" ? "arrow-left-md" : "arrow-right-md")],
            ),
      ]);
    return () => {
      validate(props);
      const rootAttributes = Object.fromEntries(
        Object.entries(attrs).filter(
          ([key]) => ["id", "style"].includes(key) || key.startsWith("data-"),
        ),
      );
      return h(
        "nav",
        {
          ...rootAttributes,
          ref: element,
          class: ["shlz-pagination", attrs.class],
          "aria-label": props.label,
        },
        [
          h("ul", { class: "shlz-pagination__list" }, [
            direction("previous", props.previous),
            ...props.items.map((item) =>
              item.kind === "ellipsis"
                ? h("li", { key: `ellipsis:${item.key}` }, [
                    h(
                      "span",
                      {
                        class: [
                          "shlz-pagination__item",
                          "shlz-pagination__item--ellipsis",
                        ],
                        "aria-hidden": "true",
                      },
                      "…",
                    ),
                  ])
                : h(
                    "li",
                    { key: `${typeof item.value}:${String(item.value)}` },
                    [
                      h(
                        "a",
                        {
                          class: "shlz-pagination__item",
                          href: item.href,
                          "aria-label": item.label,
                          "aria-current":
                            item.value === props.current ? "page" : undefined,
                          onClick: (event: MouseEvent) =>
                            emit("navigate", {
                              kind: "page",
                              value: item.value,
                              href: item.href,
                              event,
                            }),
                        },
                        String(item.value),
                      ),
                    ],
                  ),
            ),
            direction("next", props.next),
          ]),
        ],
      );
    };
  },
});

type PaginationInstance = Omit<
  InstanceType<typeof PaginationImplementation>,
  "$props"
> & {
  $props: PaginationProps &
    VNodeProps & {
      onNavigate?: (payload: PaginationNavigate) => void;
    };
} & PaginationHandle;

export const ShlzPagination =
  PaginationImplementation as unknown as new () => PaginationInstance;
