import { expect, test } from "@playwright/test";
import { renderToString } from "vue/server-renderer";
import { createPlanner } from "../fixtures/planner-schedule-vue-probe.js";
import { collectHydrationErrors } from "./hydration.js";

const shared = {
  title: "Inspection",
  time: "10:00–12:00",
  day: 1,
  start: 1,
  end: 3,
  laneCount: 2,
};
const inputs = {
  label: "Service",
  days: ["Monday", "Tuesday"],
  slots: ["09:00", "10:00", "11:00"],
  events: [
    { ...shared, id: "b", status: "Booked", lane: 1 },
    { ...shared, id: "a", status: "Pending", lane: 0 },
  ],
  selectedId: "b",
};
test("dispatcher requests an appointment; only parent changes the summary", async ({
  page,
}) => {
  const errors = collectHydrationErrors(page);
  const markup = await renderToString(createPlanner(inputs).app);
  await page.route("/planner-probe", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><meta charset="utf-8"><script type="module" src="/@vite/env"></script><link rel="stylesheet" href="/packages/styles/dist/shlz.css"><main class="shlz-scope">${markup}</main>`,
    }),
  );
  await page.goto("/planner-probe");
  const buttons = page
    .getByRole("region", { name: "Service" })
    .getByRole("button");
  const current = page.locator("[aria-current=true]");
  const summary = page.locator("output");
  await expect(current).toHaveAccessibleName(
    "Inspection, Tuesday, 10:00–12:00, Booked",
  );
  await expect(buttons.nth(1)).toHaveAccessibleName(
    "Inspection, Tuesday, 10:00–12:00, Pending",
  );
  const right = await buttons.first().boundingBox();
  const left = await buttons.last().boundingBox();
  expect(left.x + left.width).toBeLessThanOrEqual(right.x);
  expect(
    await page.evaluate(async (inputs) => {
      const original = document.querySelector("[aria-current]");
      const { createPlanner } =
        await import("/tools/fixtures/planner-schedule-vue-probe.js");
      window.planner = createPlanner(inputs);
      window.planner.app.mount("main");
      return original === document.querySelector("[aria-current]");
    }, inputs),
  ).toBe(true);
  const requests = () => page.evaluate(() => window.planner.requests);
  expect(await requests()).toEqual([]);
  await buttons.last().click();
  await expect(current).toContainText("Booked");
  await expect(summary).toHaveText("Booked");
  expect(await requests()).toEqual(["a"]);
  await buttons.last().press("Enter");
  await page.evaluate(() => {
    window.planner.state.selectedId = "a";
  });
  await expect(summary).toHaveText("Pending");
  await page.evaluate(() => window.planner.state.events.reverse());
  await expect(buttons.first()).toHaveAttribute("aria-current", "true");
  await page.evaluate(() => window.planner.state.events.shift());
  await expect(current).toHaveCount(0);
  await expect(summary).toHaveText("None");
  await page.evaluate(() => {
    window.planner.state.events = [];
  });
  await expect(buttons).toHaveCount(0);
  await page.evaluate(
    (events) =>
      Object.assign(window.planner.state, { events, selectedId: null }),
    inputs.events,
  );
  await expect(buttons).toHaveCount(2);
  await expect(current).toHaveCount(0);
  expect(await requests()).toEqual(["a", "a"]);
  expect(errors).toEqual([]);
});
