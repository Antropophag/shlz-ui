import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";

const candidate = resolve(process.argv[2] ?? ".");
const entry =
  candidate === process.cwd()
    ? resolve("packages/vue/dist/index.js")
    : resolve("tools/fixtures/vue-bar-chart-bad.mjs");
assert.ok(candidate === process.cwd() || candidate === entry);
const { ShlzBarChart } = await import(pathToFileURL(entry).href);
assert.ok(ShlzBarChart);
const render = (name) =>
  renderToString(
    createSSRApp({
      render: () =>
        h(ShlzBarChart, {
          plotLabel: "Work",
          legendLabel: "Status",
          tableLabel: "Show",
          tableCaption: "Report",
          categoryLabel: "Day",
          data: {
            categories: [{ id: "d", label: name }],
            series: [
              {
                id: "s",
                label: "Closed",
                values: [
                  { categoryId: "d", value: 0, displayValue: "0 tickets" },
                ],
              },
            ],
          },
        }),
    }),
  );
const [a, b] = await Promise.all([render("<Today>"), render("Yesterday")]);
assert.match(a, /&lt;Today&gt;.*Closed.*0 tickets/);
assert.doesNotMatch(a, /Yesterday/);
assert.doesNotMatch(b, /Today/);
assert.match(b, /Yesterday/);
