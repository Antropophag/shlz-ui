import { ShlzCalendarGrid } from "@shlz/vue";
import { defineComponent, h, reactive } from "vue";
function content(isExpanded, label) {
  const today = { "data-shlz-calendar-grid-state": "today" };
  const button = (kind, id, text) =>
    h(
      "button",
      {
        type: "button",
        "data-shlz-calendar-grid-disclosure": kind,
        "aria-controls": id,
        "aria-expanded": String(isExpanded(id)),
      },
      text,
    );
  return [
    h("thead", [
      h("tr", { "data-shlz-calendar-grid-header-row": "temporal" }, [
        h("th", { scope: "col", rowspan: 2 }, "Team"),
        h(
          "th",
          { ...today, scope: "colgroup", colspan: 1, id: "delivery-period" },
          [h("span", { class: "shlz-calendar-grid__group-label" }, "Today")],
        ),
      ]),
      h("tr", { "data-shlz-calendar-grid-header-row": "dates" }, [
        h(
          "th",
          {
            ...today,
            scope: "col",
            id: "delivery-date",
            headers: "delivery-period",
          },
          "28 Aug",
        ),
      ]),
    ]),
    h("tbody", [
      h("tr", [
        h("th", { scope: "row", id: "delivery-team" }, [
          button("row", "delivery-details", label),
        ]),
        h(
          "td",
          { ...today, headers: "delivery-team delivery-period delivery-date" },
          [
            h(
              "div",
              {
                id: "delivery-details",
                hidden: !isExpanded("delivery-details"),
              },
              "Release notes",
            ),
            button("cell", "delivery-extra", "More"),
            h(
              "div",
              { id: "delivery-extra", hidden: !isExpanded("delivery-extra") },
              "Checklist",
            ),
          ],
        ),
      ]),
    ]),
  ];
}

export const CalendarGridConsumer = defineComponent({
  props: {
    initialExpandedIds: { type: Array, default: () => ["delivery-details"] },
  },
  setup(props, { expose }) {
    const state = reactive({
      expandedIds: [...props.initialExpandedIds],
      mounted: true,
      tableLabel: "Delivery",
      label: "Design",
      accept: true,
    });
    const requests = [];
    function onDisclosure(detail) {
      requests.push(detail);
      if (!state.accept) return;
      state.expandedIds = detail.expanded
        ? [...state.expandedIds, detail.id]
        : state.expandedIds.filter((id) => id !== detail.id);
    }
    expose({ state, requests });
    return () =>
      state.mounted &&
      h(
        ShlzCalendarGrid,
        {
          expandedIds: state.expandedIds,
          onDisclosure,
          "data-component-audit-id": "vue-calendar-grid-consumer",
        },
        {
          default: ({ isExpanded }) =>
            h(
              "table",
              { "aria-label": state.tableLabel },
              content(isExpanded, state.label),
            ),
        },
      );
  },
});
