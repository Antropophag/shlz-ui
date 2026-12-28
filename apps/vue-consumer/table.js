import { defineComponent, h, ref } from "vue";
import { ShlzTable } from "@shlz/vue";

const initialRows = [
  {
    id: "alpha",
    request: "Long application-owned request title",
    owner: "Anna",
  },
  { id: "beta", request: "Second request", owner: "Boris" },
];

export const TableConsumer = defineComponent({
  name: "TableConsumer",
  setup(_props, { expose }) {
    const rows = ref(initialRows);
    const mounted = ref(true);
    const table = ref(null);
    const activations = [];
    expose({
      configure: ({ rows: nextRows } = {}) => {
        if (nextRows) rows.value = nextRows;
      },
      toggle: () => {
        mounted.value = !mounted.value;
      },
      read: () => ({
        mounted: mounted.value,
        tag: table.value?.element?.tagName ?? null,
        rows: rows.value.map(({ id }) => id),
        activations: [...activations],
      }),
    });
    return () =>
      h(
        "section",
        {
          id: "table-consumer",
          "aria-label": "Table consumer fixture",
          style: { inlineSize: "100%", maxInlineSize: "100%" },
        },
        mounted.value
          ? [
              h(
                ShlzTable,
                {
                  ref: table,
                  caption: "Requests",
                  id: "reactive-table",
                  class: "consumer-table",
                  "data-component-audit-id": "vue-table-consumer",
                },
                {
                  head: () =>
                    h("tr", { class: "shlz-table__row" }, [
                      h(
                        "th",
                        { class: "shlz-table__cell", scope: "col" },
                        "Request",
                      ),
                      h(
                        "th",
                        { class: "shlz-table__cell", scope: "col" },
                        "Owner",
                      ),
                      h(
                        "th",
                        { class: "shlz-table__cell", scope: "col" },
                        "Action",
                      ),
                    ]),
                  default: () =>
                    rows.value.length
                      ? rows.value.map((row) =>
                          h(
                            "tr",
                            {
                              key: row.id,
                              class: "shlz-table__row",
                              "data-row-id": row.id,
                            },
                            [
                              h(
                                "td",
                                { class: "shlz-table__cell" },
                                row.request,
                              ),
                              h("td", { class: "shlz-table__cell" }, row.owner),
                              h("td", { class: "shlz-table__cell" }, [
                                h(
                                  "button",
                                  {
                                    type: "button",
                                    onClick: () => activations.push(row.id),
                                  },
                                  `Open ${row.id}`,
                                ),
                              ]),
                            ],
                          ),
                        )
                      : [
                          h("tr", { key: "empty", class: "shlz-table__row" }, [
                            h(
                              "td",
                              { class: "shlz-table__cell", colspan: 3 },
                              "No requests",
                            ),
                          ]),
                        ],
                },
              ),
            ]
          : [],
      );
  },
});
