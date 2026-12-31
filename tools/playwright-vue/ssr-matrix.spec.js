import { expect, test } from "@playwright/test";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { collectHydrationErrors } from "./hydration.js";

test("public Vue exports render in isolated server requests", async () => {
  expect("window" in globalThis).toBe(false);
  expect("document" in globalThis).toBe(false);
  const { defineTooltipProps, ...components } = await import("@shlz/vue");
  expect(defineTooltipProps).toBeInstanceOf(Function);
  const { createConsumer } = await import("../../apps/vue-consumer/app.js");

  async function render(openPopover) {
    const app = createConsumer(false, openPopover);
    const rendered = new Set();
    app.mixin({
      created() {
        rendered.add(this.$.type);
      },
    });
    const html = await renderToString(app);
    const missing = Object.keys(components).filter(
      (name) => !rendered.has(components[name]),
    );
    expect(missing).toEqual([]);
    return html;
  }

  const [closed, open] = await Promise.all([render(false), render(true)]);
  for (const html of [closed, open])
    expect(html).toContain(
      '<div id="delivery-date-picker" data-component-audit-id="date-picker-calendar-vue-delivery"></div>',
    );
  expect(closed).toContain('id="booking-popover"');
  expect(open).not.toContain('id="booking-popover"');
  expect(open).toContain('id="shlz-popover-');
  expect(await render(false)).toBe(closed);
  expect(await render(true)).toBe(open);
});

function readClosedOverlays(page) {
  return page.evaluate(() => {
    const closed = (root, trigger, panel) =>
      [...document.querySelectorAll(root)].map(
        (node) =>
          node.querySelector(trigger).getAttribute("aria-expanded") ===
            "false" && node.querySelector(panel).hidden,
      );
    return {
      select: closed(
        "[data-shlz-select]",
        '[role="combobox"]',
        '[role="listbox"]',
      ),
      dropdown: closed("[data-shlz-dropdown]", "button", '[role="menu"]'),
      tooltip: [...document.querySelectorAll('[role="tooltip"]')].map(
        (surface) => surface.hidden,
      ),
    };
  });
}

function expectClosedOverlays(states) {
  for (const [component, instances] of Object.entries(states)) {
    expect(instances.length, component).toBeGreaterThan(0);
    expect(instances, component).toEqual(instances.map(() => true));
  }
}

test("matching hydration retains server elements and IDs", async ({ page }) => {
  const errors = collectHydrationErrors(page);
  let serverOverlays;
  await page.route(
    (url) => url.pathname === "/apps/vue-consumer/client.js",
    async (route) => {
      await page.waitForFunction(() => document.readyState !== "loading");
      serverOverlays = await readClosedOverlays(page);
      await page.evaluate(() => {
        window.serverElements = [...document.querySelectorAll("#app *")].map(
          (node) => ({ node, id: node.id }),
        );
      });
      await route.continue();
    },
  );
  await page.goto("/");
  await page.waitForFunction(() => window.consumerHydrated);
  expectClosedOverlays(serverOverlays);
  expectClosedOverlays(await readClosedOverlays(page));
  const changes = await page.evaluate(() => {
    if (!window.serverElements.length) throw new Error("Empty SSR consumer");
    return window.serverElements
      .filter(({ node, id }) => !node.isConnected || node.id !== id)
      .map(({ node, id }) => [node.tagName, node.className, id, node.id]);
  });
  expect(changes).toEqual([]);
  expect(errors).toEqual([]);
});

test("public Calendar Grid isolates opposite row and cell membership in server markup", async ({
  page,
}) => {
  const { CalendarGridConsumer } =
    await import("../../apps/vue-consumer/calendar-grid.js");
  const inputs = [["delivery-details"], ["delivery-extra"]];
  const responses = await Promise.all(
    inputs.map((initialExpandedIds) =>
      renderToString(
        createSSRApp(CalendarGridConsumer, { initialExpandedIds }),
      ),
    ),
  );
  for (const [index, markup] of responses.entries()) {
    await page.setContent(markup);
    const grid = page.locator(".shlz-calendar-grid[data-shlz-calendar-grid]");
    await expect(grid.getByRole("table")).toHaveAccessibleName("Delivery");
    await expect(grid.locator("th#delivery-team")).toHaveAttribute(
      "scope",
      "row",
    );
    await expect(grid.locator("th#delivery-period")).toHaveAttribute(
      "scope",
      "colgroup",
    );
    const date = grid.locator("th#delivery-date");
    await expect(date).toHaveAttribute("scope", "col");
    await expect(date).toHaveAttribute("headers", "delivery-period");
    await expect(grid.locator("td")).toHaveAttribute(
      "headers",
      "delivery-team delivery-period delivery-date",
    );
    for (const [kind, id] of [
      ["row", "delivery-details"],
      ["cell", "delivery-extra"],
    ]) {
      const expanded = inputs[index].includes(id);
      const button = grid.locator(
        `button[data-shlz-calendar-grid-disclosure="${kind}"]`,
      );
      await expect(button).toHaveAttribute("aria-controls", id);
      await expect(button).toHaveAttribute("aria-expanded", String(expanded));
      await expect(grid.locator(`#${id}`)).toHaveJSProperty(
        "hidden",
        !expanded,
      );
    }
  }
});

test("File Upload isolates metadata, error and availability per server request", async () => {
  const { ShlzFileUpload } = await import("@shlz/vue");
  const render = (disabled) =>
    renderToString(
      createSSRApp(ShlzFileUpload, {
        id: "documents",
        label: "Documents",
        spriteUrl: "/icons.svg",
        disabled,
        error: disabled ? "Too large" : "",
        files: disabled
          ? [
              {
                id: "private",
                name: "private.pdf",
                file: { secret: "do-not-serialize" },
              },
            ]
          : [],
      }),
    );
  const [blocked, empty] = await Promise.all([render(true), render(false)]);
  expect(blocked).toContain("private.pdf");
  expect(blocked).toContain("Too large");
  expect(blocked).toContain("disabled");
  expect(blocked).not.toContain("do-not-serialize");
  expect(empty).not.toMatch(/private|Too large|disabled/);
  expect(await render(false)).toBe(empty);
});

test("Planner Schedule isolates concurrent dispatcher requests", async () => {
  const { ShlzPlannerSchedule } = await import("@shlz/vue");
  const render = (label, selectedId) =>
    renderToString(
      createSSRApp(ShlzPlannerSchedule, {
        label,
        selectedId,
        days: ["Monday"],
        slots: ["09"],
        events: ["a", "b"].map((id, lane) => ({
          id,
          lane,
          laneCount: 2,
          title: `${label}-${id}`,
          time: "09",
          status: "Booked",
          day: 0,
          start: 0,
          end: 1,
        })),
      }),
    );
  const [east, west] = await Promise.all([
    render("East", "a"),
    render("West", "b"),
  ]);
  for (const [markup, name, other] of [
    [east, "East-a", "West"],
    [west, "West-b", "East"],
  ]) {
    expect(markup).not.toContain(other);
    expect(markup.match(/aria-current="true"/g)).toHaveLength(1);
    expect(markup).toContain(
      `aria-current="true" aria-label="${name}, Monday, 09, Booked"`,
    );
  }
  expect(await render("East", "a")).toBe(east);
});

test("Comment Feed keeps authors request-local", async () => {
  const { ShlzCommentFeed, ShlzCommentItem } = await import("@shlz/vue");
  const render = (author, datetime) =>
    renderToString(
      createSSRApp({
        render: () =>
          h(ShlzCommentFeed, { label: "Ticket" }, () =>
            h(ShlzCommentItem, { author, time: "Now", datetime }, () => author),
          ),
      }),
    );
  const [a, b] = await Promise.all([render("Ana"), render("Dan")]);
  expect(a).toContain('<span class="shlz-comment-feed__time">Now</span>');
  expect(a).toContain("Ana");
  expect(a).not.toContain("Dan");
  expect(b).toContain("Dan");
  expect(b).not.toContain("Ana");
  for (const invalid of [
    "",
    "invalid",
    "0000-01-01",
    "1900-02-29",
    "2026-04-31",
    "2026-08-30T12:00Z",
    " 2026-08-30",
  ])
    expect(await render("Ana", invalid)).toBe(a);
  expect(await render("Ana", "2000-02-29")).toContain(
    '<time class="shlz-comment-feed__time" datetime="2000-02-29">Now</time>',
  );
  expect(await render("Ana")).toBe(a);
});

test("Message Thread isolates requests and only marks valid dates and zoned times", async () => {
  const { ShlzMessageThread, ShlzMessageItem } = await import("@shlz/vue");
  const render = (author, datetime) =>
    renderToString(
      createSSRApp({
        render: () =>
          h(ShlzMessageThread, { label: author }, () =>
            h(
              ShlzMessageItem,
              { direction: "incoming", author, time: "Now", datetime },
              () => `<${author}>`,
            ),
          ),
      }),
    );
  await checkTimestampIsolation(render, "shlz-message-thread");
});

test("Message Thread omits empty optional slot wrappers in SSR", async () => {
  const { ShlzMessageItem } = await import("@shlz/vue");
  const { createCommentVNode, Fragment } = await import("vue");
  const render = (optional) =>
    renderToString(
      h(
        ShlzMessageItem,
        { direction: "incoming", author: "East", time: "Now" },
        {
          default: () => "Route",
          avatar: optional,
          attachments: optional,
          meta: optional,
        },
      ),
    );
  const sparse = await render(undefined);
  for (const absent of [
    () => [],
    () => createCommentVNode("v-if"),
    () => h(Fragment, [createCommentVNode(), "   "]),
  ])
    expect(await render(absent)).toBe(sparse);
});

test("History Timeline isolates requests and only marks valid dates and zoned times", async () => {
  const { ShlzHistoryTimeline, ShlzHistoryEntry } = await import("@shlz/vue");
  const render = (author, datetime) =>
    renderToString(
      createSSRApp({
        render: () =>
          h(ShlzHistoryTimeline, { label: author }, () =>
            h(
              ShlzHistoryEntry,
              { kind: "created", actor: author, time: "Now", datetime },
              () => `<${author}>`,
            ),
          ),
      }),
    );
  await checkTimestampIsolation(render, "shlz-history-timeline");
});

test("History Timeline omits empty optional slot wrappers in SSR", async () => {
  const { ShlzHistoryEntry } = await import("@shlz/vue");
  const { createCommentVNode, Fragment } = await import("vue");
  const render = (optional) =>
    renderToString(
      h(
        ShlzHistoryEntry,
        { kind: "created", actor: "East", time: "Now" },
        {
          default: optional,
          values: optional,
          quote: optional,
          tags: optional,
          people: optional,
          attachment: optional,
        },
      ),
    );
  const sparse = await render(undefined);
  for (const absent of [
    () => [],
    () => createCommentVNode("v-if"),
    () => h(Fragment, [createCommentVNode(), "   "]),
  ])
    expect(await render(absent)).toBe(sparse);
});

async function checkTimestampIsolation(render, prefix) {
  const [a, b] = await Promise.all([
    render("East"),
    render("West", "2024-02-29T23:59Z"),
  ]);
  expect(a).toContain("&lt;East&gt;");
  expect(a).not.toContain("West");
  expect(b).not.toContain("East");
  expect(b).toContain("&lt;West&gt;");
  expect(a).toContain(`<span class="${prefix}__time">Now</span>`);
  for (const value of [
    "",
    "0000-01-01",
    "1900-02-29",
    "2026-04-31T12:34Z",
    "2026-08-30T12:00",
    "2026-08-30T24:00Z",
    "2026-08-30T12:60Z",
    "2026-08-30T12:00:60Z",
    "2026-08-30T12:00+24:00",
    "2026-08-30T12:00-03:60",
    " 2024-02-29",
    "2024-02-29T12:00Z ",
  ])
    expect(await render("East", value)).toBe(a);
  for (const value of [
    "0001-01-01",
    "2000-02-29",
    "9999-12-31T23:59:59-05:00",
    "2024-02-29T23:59Z",
  ])
    expect(await render("West", value)).toContain(
      `<time class="${prefix}__time" datetime="${value}">Now</time>`,
    );
  expect(await render("East")).toBe(a);
}

test("Composer isolates draft, flags and optional regions across requests", async () => {
  const { ShlzComposer } = await import("@shlz/vue");
  const render = (text, locked) =>
    renderToString(
      createSSRApp({
        render: () =>
          h(
            ShlzComposer,
            {
              id: "draft",
              label: "<Reply>",
              modelValue: text,
              disabled: locked,
              readonly: locked,
              invalid: locked,
            },
            locked
              ? {
                  status: ({ disabled, readonly, invalid }) =>
                    String(disabled && readonly && invalid),
                }
              : {},
          ),
      }),
    );
  const [a, b] = await Promise.all([
    render("<private>", true),
    render("public", false),
  ]);
  expect(a).toContain("&lt;Reply&gt;");
  expect(a).toContain("&lt;private&gt;");
  expect(a).toContain(">true<");
  expect(a).not.toContain("public");
  expect(b).toContain(">public</textarea>");
  expect(b).not.toMatch(
    /private|disabled|readonly|aria-invalid|footer|attachments|aria-describedby/,
  );
  expect(await render("<private>", true)).toBe(a);
});

test("Rich Text Toolbar isolates parent commands across SSR requests", async () => {
  const { ShlzRichTextToolbar } = await import("@shlz/vue");
  const render = (disabled) =>
    renderToString(
      h(ShlzRichTextToolbar, {
        label: disabled ? "Locked" : "Open",
        spriteUrl: "/icons.svg",
        disabled,
        groups: [
          {
            id: "g",
            label: "Style",
            commands: [
              {
                id: "b",
                icon: "bold-type",
                label: disabled ? "<private>" : "Bold",
                pressed: disabled,
              },
            ],
          },
        ],
      }),
    );
  const [locked, open] = await Promise.all([render(true), render(false)]);
  expect(locked).toContain('aria-disabled="true"');
  expect(locked).toContain(
    'aria-label="&lt;private&gt;" aria-pressed="true" disabled',
  );
  expect(open).not.toMatch(/private|disabled|Locked/);
  expect(open).toContain('aria-label="Bold" aria-pressed="false"');
  expect(await render(false)).toBe(open);
});

test("Bar Chart isolates escaped text alternatives by request", async () => {
  const { ShlzBarChart } = await import("@shlz/vue");
  const render = (label, value) =>
    renderToString(
      createSSRApp({
        render: () =>
          h(ShlzBarChart, {
            plotLabel: "Requests",
            legendLabel: "State",
            tableLabel: "Show",
            tableCaption: "Report",
            categoryLabel: "Day",
            data: {
              categories: [{ id: "day", label }],
              series: [
                {
                  id: "open",
                  label: "Opened",
                  values: [
                    {
                      categoryId: "day",
                      value,
                      displayValue: `${value} items`,
                    },
                  ],
                },
              ],
            },
          }),
      }),
    );
  const [a, b] = await Promise.all([
    render("<Today>", 0),
    render("Yesterday", 9),
  ]);
  expect(a).toContain("&lt;Today&gt;");
  expect(a).toContain("Opened: 0 items");
  expect(a).not.toMatch(/Yesterday|9 items/);
  expect(b).toContain("Yesterday");
  expect(b).toContain("Opened: 9 items");
  expect(b).not.toMatch(/Today|0 items/);
});

test("independent SSR roots hydrate with unique Select IDs and local ARIA targets", async ({
  page,
}) => {
  const errors = collectHydrationErrors(page);
  const { createFilter } = await import("../fixtures/vue-select-roots.js");
  const roots = ["orders", "returns"];
  const markup = await Promise.all(
    roots.map(
      async (id) =>
        `<div class="shlz-scope" id="${id}">${await renderToString(createFilter(id))}</div>`,
    ),
  );
  // Keep Vite’s Vue bootstrap but replace the single-root consumer before hydration.
  await page.route("/apps/vue-consumer/client.js", (route) =>
    route.fulfill({ contentType: "text/javascript", body: "" }),
  );
  await page.goto("/");
  await page.locator("#app").evaluate((node, html) => {
    node.outerHTML = html;
  }, markup.join(""));
  const ids = () =>
    page.locator("[id]").evaluateAll((nodes) => nodes.map((node) => node.id));
  const serverIds = await ids();
  expect(new Set(serverIds).size).toBe(serverIds.length);
  await page.evaluate(async (roots) => {
    const { createFilter } =
      await import("/tools/fixtures/vue-select-roots.js");
    for (const id of roots) createFilter(id).mount(`#${id}`);
  }, roots);
  expect(await ids()).toEqual(serverIds);
  for (const id of roots) {
    const root = page.locator(`#${id}`);
    const trigger = root.getByRole("combobox", { name: `Status (${id}) New` });
    const list = root.locator('[role="listbox"]');
    await expect(trigger).toHaveAttribute(
      "aria-controls",
      await list.getAttribute("id"),
    );
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(list).toBeVisible();
    await expect(list).toHaveAccessibleName(`Status (${id})`);
    await trigger.press("Escape");
    await expect(list).toBeHidden();
  }
  expect(errors).toEqual([]);
});
