import { expect, test } from "@playwright/test";

async function mountCore(page) {
  await page.route("/core-select", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html>
    <form><span id="label">Status</span>
      <button type="button" role="combobox" aria-haspopup="listbox" aria-controls="choices" aria-labelledby="label">Choose</button>
      <div id="choices" role="listbox" aria-labelledby="label">
        <button type="button" role="option" tabindex="-1" data-value="new">New</button>
        <button type="button" role="option" tabindex="-1" data-value="work">Working</button>
        <button type="button" role="option" tabindex="-1" data-value="closed" aria-disabled="true">Closed</button>
      </div>
      <input type="hidden" name="status" value="new">
    </form>`,
    }),
  );
  await page.goto("/core-select");
  await page.locator("form").evaluate(async (form) => {
    const { SelectController } =
      await import("/packages/behaviors/dist/select.js");
    const controller = new SelectController(form);
    controller.setValue("closed");
    if (controller.input.value !== "closed")
      throw new Error("Programmatic selection rejected");
    controller.setValue("new");
  });
  return page.locator("form");
}

for (const layer of ["core", "Vue"]) {
  test(`${layer} ignores disabled options after pointer and keyboard input`, async ({
    page,
  }) => {
    let form;
    if (layer === "core") form = await mountCore(page);
    else {
      await page.goto("/");
      await expect
        .poll(() => page.evaluate(() => window.consumerHydrated))
        .toBe(true);
      form = page.locator("#vue-select-form");
    }
    await form.evaluate((node) => {
      window.selectionEvents = [];
      for (const type of ["input", "change"])
        node.addEventListener(type, () => window.selectionEvents.push(type));
    });
    const check = async (value, emissions, requests) => {
      expect(
        await form.evaluate((node) => ({
          status: new globalThis.FormData(node).get("status"),
          emissions: window.selectionEvents,
        })),
      ).toEqual({ status: value, emissions });
      if (layer === "Vue")
        expect(await page.evaluate(() => window.selectConsumer.read())).toEqual(
          { status: value, requests },
        );
    };
    await form.getByRole("combobox").click();
    const closed = form.locator('[data-value="closed"]');
    await expect(closed).toHaveAttribute("aria-disabled", "true");
    for (const key of ["Enter", "Space"]) {
      await closed.click({ force: true });
      // WebKit does not always focus buttons on pointer activation.
      await closed.focus();
      await page.keyboard.press(key);
      await check("new", [], []);
    }
    await closed.evaluate((node) => {
      node.removeAttribute("aria-disabled");
      node.disabled = true;
    });
    await closed.dispatchEvent("click");
    await check("new", [], []);
    const work = form.locator('[data-value="work"]');
    await work.focus();
    await page.keyboard.press("End");
    await expect(
      form.locator(
        layer === "core" ? '[data-value="work"]' : '[data-value="waiting"]',
      ),
    ).toBeFocused();
    await work.focus();
    await page.keyboard.press("Enter");
    await check("work", ["input", "change"], ["work"]);
  });
}
