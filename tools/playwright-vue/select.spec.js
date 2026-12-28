import { expect, test } from "@playwright/test";

const root = (page, id = "vue-select-status") =>
  page.locator(`[data-component-audit-id="${id}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect
    .poll(() => page.evaluate(() => window.consumerHydrated))
    .toBe(true);
});

test("hydrates controlled selection and preserves accepted, repeated and refused commits", async ({
  page,
}) => {
  expect(await page.evaluate(() => window.serverSelects.length)).toBe(3);
  const select = root(page);
  await expect(select.getByRole("combobox")).toHaveText("Новая");
  await expect(select).toHaveAttribute("data-consumer-marker", "allowed");
  await expect(select).toHaveClass(/consumer-select/);
  await expect(select).toHaveCSS("max-width", "360px");
  await expect(select).not.toHaveAttribute("id");
  await expect(select).not.toHaveAttribute("role");
  await expect(select).not.toHaveAttribute("tabindex");
  await expect(select).not.toHaveAttribute("aria-label");

  await select.getByRole("combobox").click();
  await select.getByRole("option", { name: "В работе" }).click();
  await expect(select.getByRole("combobox")).toHaveText("В работе");
  expect(await page.evaluate(() => window.selectConsumer.read())).toEqual({
    status: "work",
    requests: ["work"],
  });

  await select.getByRole("combobox").click();
  await select.getByRole("option", { name: "В работе" }).click();
  await page.evaluate(() =>
    window.selectConsumer.configure({ accepted: false }),
  );
  await select.getByRole("combobox").click();
  await select.getByRole("option", { name: "Новая" }).click();
  await expect(select.getByRole("combobox")).toHaveText("В работе");
  expect(await page.evaluate(() => window.selectConsumer.read())).toEqual({
    status: "work",
    requests: ["work", "work", "new"],
  });
});

test("projects reactive options silently, restores missing values and resets application state", async ({
  page,
}) => {
  const select = root(page);
  await page.evaluate(() =>
    window.selectConsumer.configure({
      status: "work",
      options: [
        { value: "", label: "Choose" },
        { value: "new", label: "New" },
      ],
    }),
  );
  await expect(select.getByRole("combobox")).toHaveText("Choose");
  expect(
    await page.evaluate(() => window.selectConsumer.read().requests),
  ).toEqual([]);
  await page.evaluate(() =>
    window.selectConsumer.configure({
      options: [
        { value: "", label: "Choose" },
        { value: "work", label: "Renamed work" },
      ],
    }),
  );
  await expect(select.getByRole("combobox")).toHaveText("Renamed work");

  await select.getByRole("combobox").click();
  await select.getByRole("option", { name: "Renamed work" }).focus();
  await page.evaluate(() =>
    window.selectConsumer.configure({
      options: [
        { value: "", label: "Choose" },
        { value: "work", label: "Updated work" },
        { value: "done", label: "Done" },
      ],
    }),
  );
  await expect(select.getByRole("listbox")).toBeVisible();
  await expect(
    select.getByRole("option", { name: "Updated work" }),
  ).toBeFocused();
  await page.evaluate(() =>
    window.selectConsumer.configure({
      options: [
        { value: "", label: "Choose" },
        { value: "done", label: "Done" },
      ],
    }),
  );
  await expect(select.getByRole("listbox")).toBeVisible();
  await expect(select.getByRole("option", { name: "Choose" })).toBeFocused();
  await select.getByRole("option", { name: "Choose" }).press("ArrowDown");
  await expect(select.getByRole("option", { name: "Done" })).toBeFocused();
  await select.getByRole("option", { name: "Done" }).press("Enter");
  await expect(select.getByRole("combobox")).toHaveText("Done");

  await page.getByRole("button", { name: "Сбросить", exact: true }).click();
  await expect(select.getByRole("combobox")).toHaveText("Choose");
});

test("supports keyboard, form data, disabled semantics and teardown", async ({
  page,
}) => {
  const select = root(page);
  const trigger = select.getByRole("combobox");
  await trigger.focus();
  await trigger.press("ArrowDown");
  await expect(select.getByRole("listbox")).toBeVisible();
  await expect(select.getByRole("option", { name: "Новая" })).toBeFocused();
  await select.getByRole("option", { name: "Новая" }).press("ArrowDown");
  await expect(select.getByRole("option", { name: "В работе" })).toBeFocused();
  await select.getByRole("option", { name: "В работе" }).press("Enter");
  await expect(trigger).toBeFocused();
  expect(
    await page.evaluate(() =>
      Object.fromEntries(
        new globalThis.FormData(document.querySelector("#vue-select-form")),
      ),
    ),
  ).toEqual({ status: "work" });

  const disabled = root(page, "vue-select-disabled");
  await expect(disabled.getByRole("combobox")).toBeDisabled();
  await expect(disabled.getByRole("combobox")).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await page.evaluate(() =>
    window.selectConsumer.configure({ mounted: false }),
  );
  await expect(select).toHaveCount(0);
  expect(await page.pageErrors()).toEqual([]);
});

test("retains source-backed geometry under interaction and narrow long content", async ({
  page,
}) => {
  const stress = root(page, "vue-select-stress");
  const trigger = stress.getByRole("combobox");
  await expect(trigger).toHaveCSS("height", "32px");
  await trigger.hover();
  await trigger.focus();
  await trigger.press("Enter");
  await expect(stress.getByRole("listbox")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 720 });
  await expect(stress).toHaveCSS("max-width", "100%");
  expect(
    await stress.evaluate((node) => node.scrollWidth <= node.clientWidth),
  ).toBe(true);
  await expect(stress.getByRole("listbox")).toHaveCSS("border-radius", "12px");
});
