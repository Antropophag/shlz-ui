import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium, expect } from "@playwright/test";
import { build, preview } from "vite";

export async function checkQuickstarts(core, vue) {
  const php =
    process.env.PHP_BINARY ??
    (process.platform === "darwin" ? "/opt/homebrew/bin/php" : "/usr/bin/php");
  assert(
    path.isAbsolute(php),
    "PHP_BINARY must be an absolute path to PHP CLI",
  );
  const browser = await chromium.launch();
  try {
    for (const [dir, files] of [
      [core, ["index.html", "index.php", "tabs.js"]],
      [vue, ["vue.html", "vue.js"]],
    ]) {
      for (const file of files)
        await copyFile(
          path.join("docs/quickstarts", file),
          path.join(dir, file),
        );
    }
    await writeFile(
      path.join(core, "php.html"),
      execFileSync(php, ["index.php"], { cwd: core }),
    );
    for (const [dir, entry] of [
      [core, "index.html"],
      [core, "php.html"],
      [vue, "vue.html"],
    ]) {
      const config = {
        root: dir,
        configFile: false,
        logLevel: "silent",
        build: { rollupOptions: { input: path.join(dir, entry) } },
      };
      await build(config);
      const server = await preview({
        ...config,
        preview: { host: "127.0.0.1", port: 0 },
      });
      try {
        const page = await browser.newPage();
        await page.goto(`${server.resolvedUrls.local[0]}${entry}`);
        if (dir === vue) {
          await expect(page.locator(".shlz-button")).toHaveCSS(
            "display",
            "inline-flex",
          );
          await page.getByRole("button", { name: "Count: 0" }).click();
          await expect(page.locator(".shlz-button")).toHaveText("Count: 1");
          await page.locator("#stop").click();
          await expect(page.locator("#app")).toBeEmpty();
        } else {
          if (entry === "php.html")
            await expect(page.getByRole("tabpanel")).toHaveText(
              "Заявка & история",
            );
          await expect(page.getByRole("tablist")).toHaveCSS("display", "flex");
          await page.locator("#history-tab").click();
          await expect(page.locator("#history-panel")).toBeVisible();
          await page.locator("#stop").click();
          await page.locator("#details-tab").click();
          await expect(page.locator("#history-panel")).toBeVisible();
        }
        await page.close();
        console.log(`Packed quickstart passed: ${entry}`);
      } finally {
        await server.close();
      }
    }
    const script = path.join(core, "tabs.js");
    await writeFile(
      script,
      (await readFile(script, "utf8")).replace(
        "@shlz/behaviors/tabs",
        "@shlz/behaviors/missing",
      ),
    );
    await assert.rejects(
      build({ root: core, configFile: false, logLevel: "silent" }),
      /"\.\/missing" specifier in "@shlz\/behaviors"/,
    );
    console.log("Invalid packed quickstart import rejected");
  } finally {
    await browser.close();
  }
}
