import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { h } from "vue";
import { renderToString } from "vue/server-renderer";
const target = resolve(process.argv[2] ?? ".");
assert.ok(
  target === process.cwd() ||
    target === resolve("tools/fixtures/vue-planner-schedule-bad.mjs"),
);
const { ShlzPlannerSchedule } = await import(
  pathToFileURL(
    target === process.cwd() ? resolve("packages/vue/dist/index.js") : target,
  )
);
const markup = await renderToString(
  h(ShlzPlannerSchedule, {
    label: "Dispatch",
    days: ["Monday"],
    slots: ["09"],
    selectedId: "second",
    events: ["first", "second"].map((id, lane) => ({
      id,
      lane,
      laneCount: 2,
      title: id,
      time: "09",
      status: "Booked",
      day: 0,
      start: 0,
      end: 1,
    })),
  }),
);
assert.equal(markup.match(/aria-current="true"/g)?.length, 1);
assert.match(
  markup,
  /<button[^>]*aria-current="true"[^>]*aria-label="second, Monday, 09, Booked"/,
);
