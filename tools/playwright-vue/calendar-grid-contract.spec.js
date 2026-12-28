import { expect, test } from "@playwright/test";
import { renderToString } from "vue/server-renderer";
import { createProbe } from "../fixtures/calendar-grid-vue-probe.js";
import {
  inspectComponentOccurrences,
  readComponentAuditManifest,
} from "../playwright/component-audit.js";
import { collectHydrationErrors } from "./hydration.js";

const manifest = await readComponentAuditManifest(
  new globalThis.URL(
    "../../docs/component-audits/calendar-grid.json",
    import.meta.url,
  ),
);

async function checkPairs(page, ids) {
  for (const [kind, id] of [
    ["row", "details"],
    ["cell", "extra"],
  ]) {
    const button = page.locator(
      `[data-shlz-calendar-grid-disclosure="${kind}"]`,
    );
    await expect(button).toHaveAttribute("aria-controls", id);
    await expect(button).toHaveAttribute(
      "aria-expanded",
      String(ids.includes(id)),
    );
    await expect(page.locator(`#${id}`)).toHaveJSProperty(
      "hidden",
      !ids.includes(id),
    );
  }
}

async function checkState(page, ids, events) {
  await checkPairs(page, ids);
  expect(
    await page.evaluate(() => ({
      ids: window.probe.state.expandedIds,
      requests: window.probe.requests,
      native: window.notifications,
    })),
  ).toEqual({ ids, requests: events, native: events });
}

test("isolated Vue SSR requests project opposite pairs before any browser enhancement", async ({
  page,
}) => {
  const inputs = [["details"], ["extra"]];
  const hosts = inputs.map(createProbe);
  hosts[1].state.tableLabel = "Release plan";
  const responses = await Promise.all(
    hosts.map(({ app }) => renderToString(app)),
  );
  for (const [index, markup] of responses.entries()) {
    await page.setContent(markup);
    await expect(page.getByRole("table")).toHaveAccessibleName(
      index === 0 ? "Delivery" : "Release plan",
    );
    await expect(page.locator("th#period")).toHaveAttribute(
      "scope",
      "colgroup",
    );
    await expect(page.locator("th#date")).toHaveAttribute("headers", "period");
    await expect(page.locator("th#team")).toHaveAttribute("scope", "row");
    await expect(page.locator("td")).toHaveAttribute(
      "headers",
      "team period date",
    );
    await checkPairs(page, inputs[index]);
    expect(hosts[index].requests).toEqual([]);
  }
});

test("hydrates in place, reconciles disclosure requests and disposes the controller", async ({
  page,
}) => {
  const errors = collectHydrationErrors(page);
  const initial = ["details"];
  const markup = await renderToString(createProbe(initial).app);
  await page.route("/calendar-grid-probe", (route) =>
    route.fulfill({
      contentType: "text/html",
      // Load Vite's Vue feature flags without starting the product consumer.
      body: `<!doctype html><script type="module" src="/@vite/env"></script><main>${markup}</main>`,
    }),
  );
  await page.goto("/calendar-grid-probe");
  await expect(page.getByRole("table", { name: "Delivery" })).toBeVisible();
  await checkPairs(page, initial);
  const retained = await page.evaluate(async (ids) => {
    const nodes = [
      ...document.querySelectorAll("table, button, #details, #extra"),
    ];
    window.notifications = [];
    document
      .querySelector("[data-shlz-calendar-grid]")
      .addEventListener("shlz:calendar-grid-disclosure", (event) =>
        window.notifications.push(event.detail),
      );
    const { createProbe } =
      await import("/tools/fixtures/calendar-grid-vue-probe.js");
    window.probe = createProbe(ids);
    window.probe.app.mount("main");
    return nodes.every((node) => node.isConnected);
  }, initial);
  expect(retained).toBe(true);
  await checkState(page, initial, []);
  expect(await inspectComponentOccurrences(page, manifest)).toEqual({
    occurrences: ["calendar-grid-vue-probe"],
    unclassifiedLegacy: [],
    diagnosticLegacy: 0,
  });

  const row = { kind: "row", id: "details", expanded: false };
  const cell = { kind: "cell", id: "extra", expanded: true };
  await page.getByRole("button", { name: "Design" }).press("Enter");
  await checkState(page, [], [row]);
  await page.evaluate(() => {
    window.probe.state.accept = false;
  });
  await page.getByRole("button", { name: "More" }).click();
  await checkState(page, [], [row, cell]);

  await page.evaluate(() => {
    window.probe.state.expandedIds = ["details", "extra"];
  });
  await checkState(page, ["details", "extra"], [row, cell]);
  await page.evaluate(() => {
    window.probe.state.label = "Engineering";
    window.probe.state.tableLabel = "Engineering deliveries";
  });
  await expect(page.getByRole("table")).toHaveAccessibleName(
    "Engineering deliveries",
  );
  await expect(page.getByRole("button", { name: "Engineering" })).toBeVisible();
  await checkState(page, ["details", "extra"], [row, cell]);

  const after = await page.evaluate(() => {
    const button = document.querySelector('[aria-controls="extra"]');
    const target = document.querySelector("#extra");
    window.probe.app.unmount();
    button.click();
    return {
      connected: button.isConnected,
      expanded: button.getAttribute("aria-expanded"),
      hidden: target.hidden,
      native: window.notifications,
      requests: window.probe.requests,
    };
  });
  expect(after).toEqual({
    connected: false,
    expanded: "true",
    hidden: false,
    native: [row, cell],
    requests: [row, cell],
  });
  expect(errors).toEqual([]);
});
