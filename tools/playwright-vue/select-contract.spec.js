import { expect, test } from "@playwright/test";

const empty = { value: "", label: "Choose" };
const first = { value: "a", label: "Alpha" };
const second = { value: "b", label: "Beta" };
const added = { value: "c", label: "Gamma" };

test.beforeEach(async ({ page }) => {
  // Use Vite's real Vue and package resolution, without mounting the consumer.
  await page.route("/select-probe", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: "<!doctype html><body></body>",
    }),
  );
  await page.goto("/select-probe");
  await page.evaluate(
    async (options) => {
      const { mountProbe } =
        await import("/tools/playwright-vue/select-probe.js");
      window.probe = mountProbe("a", options);
    },
    [empty, first, second],
  );
});

test.afterEach(async ({ page }) => {
  await page.evaluate(() => window.probe?.unmount());
  expect(await page.pageErrors()).toEqual([]);
});

const configure = (page, patch) =>
  page.evaluate((next) => {
    Object.assign(window.probe.state, next);
  }, patch);

async function check(page, option, requests = [], modelValue = option.value) {
  await expect(page.locator("#current")).toHaveText(option.label);
  await expect(page.locator('input[type="hidden"]')).toHaveValue(option.value);
  const selected = page.locator('[role="option"][aria-selected="true"]');
  await expect(selected).toHaveCount(1);
  await expect(selected).toHaveAttribute("data-value", option.value);
  const log = await page.evaluate(() => {
    const { state, events } = window.probe;
    return { modelValue: state.modelValue, events };
  });
  expect(log).toEqual({
    modelValue,
    // The target handles change before that native event bubbles to the host.
    events: requests.flatMap((value) => [
      ["input", "hidden", value],
      ["update:modelValue", value],
      ["change", "hidden", value],
    ]),
  });
}

async function choose(page, option) {
  await page.getByRole("button").click();
  await page.getByRole("option", { name: option.label }).click();
}

test("parent writes, relabeling, removal and restoration project silently", async ({
  page,
}) => {
  await check(page, first);
  await configure(page, { modelValue: "b" });
  await check(page, second);
  const renamed = { ...second, label: "Renamed" };
  await configure(page, { options: [empty, renamed, first] });
  await check(page, renamed);
  await configure(page, { options: [empty, first] });
  await check(page, empty, [], "b");
  await configure(page, { options: [empty, first, second] });
  await check(page, second);
});

test("new and repeated choices each publish one request and one native pair", async ({
  page,
}) => {
  await configure(page, { options: [empty, added, first] });
  await choose(page, added);
  await check(page, added, ["c"]);
  await choose(page, added);
  await check(page, added, ["c", "c"]);
});

test("refusal restores the parent value without a compensating event", async ({
  page,
}) => {
  await configure(page, { accept: false });
  await choose(page, second);
  await check(page, first, ["b"]);
});
