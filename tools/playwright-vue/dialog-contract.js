import { expect } from "@playwright/test";

export function createDialogTestContext({
  experience,
  reviewSelector,
  launcherSelector,
}) {
  const api = (page, method, value) =>
    page.evaluate(
      ([experienceName, methodName, argument]) =>
        window[experienceName][methodName](argument),
      [experience, method, value],
    );
  const review = (page) => page.locator(reviewSelector);
  const launcher = (page) => page.locator(launcherSelector);
  const state = (page, expected) =>
    expect.poll(() => api(page, "read")).toMatchObject(expected);
  return { api, review, launcher, state };
}
