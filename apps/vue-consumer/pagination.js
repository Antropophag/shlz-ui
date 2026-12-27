import { defineComponent, h, ref } from "vue";
import { ShlzPagination } from "@shlz/vue";

const spriteUrl = "/packages/icons/dist/sprite.svg";
const windows = {
  first: {
    current: 1,
    items: [
      { kind: "page", value: 1, href: "#results-page-1" },
      { kind: "page", value: 2, href: "#results-page-2" },
      { kind: "page", value: 3, href: "#results-page-3" },
      { kind: "ellipsis", key: "after-first" },
      { kind: "page", value: 42, href: "#results-page-42" },
    ],
    previous: { href: null, unavailableLabel: "Previous page unavailable" },
    next: { href: "#results-page-2", label: "Next page" },
  },
  middle: {
    current: 6,
    items: [
      { kind: "page", value: 1, href: "#results-page-1" },
      { kind: "ellipsis", key: "before-current" },
      { kind: "page", value: 5, href: "#results-page-5" },
      {
        kind: "page",
        value: 6,
        href: "#results-page-6",
        label: "Page 6, current",
      },
      { kind: "page", value: 7, href: "#results-page-7" },
      { kind: "ellipsis", key: "after-current" },
      { kind: "page", value: 42, href: "#results-page-42" },
    ],
    previous: { href: "#results-page-5", label: "Previous page" },
    next: { href: "#results-page-7", label: "Next page" },
  },
  last: {
    current: 42,
    items: [
      { kind: "page", value: 1, href: "#results-page-1" },
      { kind: "ellipsis", key: "before-last" },
      { kind: "page", value: 40, href: "#results-page-40" },
      { kind: "page", value: 41, href: "#results-page-41" },
      { kind: "page", value: 42, href: "#results-page-42" },
    ],
    previous: { href: "#results-page-41", label: "Previous page" },
    next: { href: null, unavailableLabel: "Next page unavailable" },
  },
};

export const PaginationConsumer = defineComponent({
  name: "PaginationConsumer",
  setup(_props, { expose }) {
    const view = ref("middle");
    const mounted = ref(true);
    const intercept = ref(false);
    const pagination = ref(null);
    const navigations = [];
    expose({
      configure: ({ window: nextWindow, cancel } = {}) => {
        if (nextWindow) view.value = nextWindow;
        if (cancel !== undefined) intercept.value = cancel;
      },
      toggle: () => {
        mounted.value = !mounted.value;
      },
      read: () => ({
        window: view.value,
        mounted: mounted.value,
        tag: pagination.value?.element?.tagName ?? null,
        navigations: navigations.map(({ event, ...entry }) => ({
          ...entry,
          button: event.button,
          ctrlKey: event.ctrlKey,
          metaKey: event.metaKey,
          defaultPrevented: event.defaultPrevented,
        })),
      }),
    });
    return () => {
      const state = windows[view.value];
      return h(
        "section",
        {
          id: "pagination-consumer",
          "aria-label": "Pagination consumer fixture",
          style: { inlineSize: "240px", maxInlineSize: "100%" },
        },
        mounted.value
          ? [
              h(ShlzPagination, {
                ...state,
                ref: pagination,
                label: "Search result pages",
                spriteUrl,
                id: "reactive-pagination",
                class: "consumer-pagination",
                "data-component-audit-id": "vue-pagination-consumer",
                onNavigate: (payload) => {
                  navigations.push(payload);
                  if (intercept.value) payload.event.preventDefault();
                },
              }),
            ]
          : [],
      );
    };
  },
});
