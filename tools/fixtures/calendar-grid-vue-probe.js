import { CalendarGridController } from "@shlz/behaviors/calendar-grid";
import {
  createSSRApp,
  h,
  nextTick,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
} from "vue";

// A fixed test fixture, not a component exported by @shlz/vue.
const grid = {
  props: ["expandedIds"],
  emits: ["disclosure"],
  setup(props, { emit, slots }) {
    const root = ref(null);
    const isExpanded = (id) => props.expandedIds.includes(id);
    let controller;
    onMounted(() => {
      controller = new CalendarGridController(root.value);
    });
    onBeforeUnmount(() => controller?.destroy());

    async function request(event) {
      if (event.target !== root.value) return;
      const { id } = event.detail;
      emit("disclosure", event.detail);
      // A declined request does not trigger a Vue patch. The controller's
      // setters emit too, so silently reconcile both sides after the flush.
      await nextTick();
      if (!root.value) return;
      const expanded = isExpanded(id);
      const escapedId = window.CSS.escape(id);
      root.value
        .querySelector(`button[aria-controls="${escapedId}"]`)
        .setAttribute("aria-expanded", String(expanded));
      root.value.querySelector(`#${escapedId}`).hidden = !expanded;
    }

    return () =>
      h(
        "div",
        {
          ref: root,
          class: "shlz-calendar-grid",
          "data-shlz-calendar-grid": "",
          "data-component-audit-id": "calendar-grid-vue-probe",
          "on:shlz:calendar-grid-disclosure": request,
        },
        slots.default({ isExpanded }),
      );
  },
};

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
        h("th", { ...today, scope: "colgroup", colspan: 1, id: "period" }, [
          h("span", { class: "shlz-calendar-grid__group-label" }, "Today"),
        ]),
      ]),
      h("tr", { "data-shlz-calendar-grid-header-row": "dates" }, [
        h(
          "th",
          { ...today, scope: "col", id: "date", headers: "period" },
          "28 Aug",
        ),
      ]),
    ]),
    h("tbody", [
      h("tr", [
        h("th", { scope: "row", id: "team" }, [
          button("row", "details", label),
        ]),
        h("td", { ...today, headers: "team period date" }, [
          h(
            "div",
            { id: "details", hidden: !isExpanded("details") },
            "Release notes",
          ),
          button("cell", "extra", "More"),
          h("div", { id: "extra", hidden: !isExpanded("extra") }, "Checklist"),
        ]),
      ]),
    ]),
  ];
}

export function createProbe(expandedIds) {
  const state = reactive({
    expandedIds,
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
  const app = createSSRApp({
    render: () =>
      h(
        grid,
        { expandedIds: state.expandedIds, onDisclosure },
        {
          default: ({ isExpanded }) =>
            h(
              "table",
              { "aria-label": state.tableLabel },
              content(isExpanded, state.label),
            ),
        },
      ),
  });
  return { app, state, requests };
}
