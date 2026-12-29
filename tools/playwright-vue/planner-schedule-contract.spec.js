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
      const original = [...document.querySelectorAll("main *")];
      const { createPlanner } =
        await import("/tools/fixtures/planner-schedule-vue-probe.js");
      window.planner = createPlanner(inputs);
      window.planner.app.mount("main");
      const hydrated = document.querySelectorAll("main *");
      return (
        original.length === hydrated.length &&
        original.every((node, index) => node === hydrated[index])
      );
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
  const selected = await current.elementHandle();
  await page.evaluate(() => window.planner.state.events.reverse());
  expect(
    await buttons
      .first()
      .evaluate((node, original) => node === original, selected),
  ).toBe(true);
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
  await buttons.first().press("Space");
  expect(await requests()).toEqual(["a", "a", "b"]);
  await expect(current).toHaveCount(0);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    Object.assign(window.planner.state, {
      days: Array.from(
        { length: 7 },
        (_, i) => `День ${i + 1} регионального обслуживания`,
      ),
      slots: Array.from({ length: 24 }, (_, i) => `${i}:00`),
      events: Array.from({ length: 60 }, (_, i) => ({
        id: String(i),
        day: i % 7,
        lane: 0,
        laneCount: 1,
        start: Math.floor(i / 7),
        end: Math.floor(i / 7) + 1,
        title: `Плановое обслуживание оборудования ${i}`,
        time: `${Math.floor(i / 7)}:00`,
        status: "Согласовано",
      })),
    });
  });
  await expect(buttons).toHaveCount(60);
  await expect(buttons.last()).toHaveAccessibleName(
    /оборудования 59, День 4 регионального обслуживания, 8:00, Согласовано/,
  );
  expect(
    await page.locator(".shlz-planner-schedule__viewport").evaluate((el) => {
      el.scrollTo(el.scrollWidth, el.scrollHeight);
      return (
        el.scrollLeft > 0 &&
        el.scrollTop > 0 &&
        document.documentElement.scrollWidth <= 320
      );
    }),
  ).toBe(true);
  expect(await requests()).toEqual(["a", "a", "b"]);
  expect(errors).toEqual([]);
});
