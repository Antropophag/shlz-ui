import { expect, test } from "@playwright/test";

// Rows: CSS sizes. Columns: diagonals, curves, dense detail and isolated dots.
const names = [
  "close-remove",
  "close",
  "close-interface-1",
  "checkmark",
  "search",
  "settings",
  "six-dot-grid",
  "drag-handle",
  "chevron-up",
  "chevron-down",
  "link",
  "link-interface-3",
  "edit",
  "calendar-interface",
  "paperclip",
];
const sizes = [16, 20, 24];

for (const dpr of [1, 1.25, 1.5, 2, 3]) {
  test.describe(`icon raster at ${dpr}x`, () => {
    test.use({ deviceScaleFactor: dpr });
    test("production sprite preserves small strokes", async ({
      page,
    }, testInfo) => {
      await page.goto("/?full=1#icons");
      const use = page.locator(".shlz-icon-card > svg use").first();
      const sprite = await use.evaluate(
        (node) => node.href.baseVal.split("#")[0],
      );
      // Isolate from catalog layout and theme, retaining the actual external use path.
      await page.setContent(`<!doctype html><style>
        body { margin: 0; background: white; color: black }
        main { display: grid; width: max-content; grid-template-columns: repeat(${names.length}, 24px); grid-auto-rows: 24px; place-items: center }
        </style><main>${sizes
          .map((size) =>
            names
              .map(
                (name) =>
                  `<svg width="${size}" height="${size}" viewBox="0 0 24 24"><use href="${sprite}#shlz-icon-${name}"/></svg>`,
              )
              .join(""),
          )
          .join("")}</main>`);
      await expect
        .poll(() =>
          page
            .locator("main use")
            .evaluateAll(
              (nodes) =>
                nodes.filter((node) => node.getBBox().width > 0).length,
            ),
        )
        .toBe(names.length * sizes.length);
      const png = await page.locator("main").screenshot({
        scale: "device",
        path: testInfo.outputPath(`sprite-${dpr}x.png`),
      });
      await testInfo.attach(`sprite-${dpr}x.png`, {
        body: png,
        contentType: "image/png",
      });
      const metrics = await page.evaluate(
        async ({ base64, names, sizes, dpr }) => {
          const image = new window.Image();
          image.src = `data:image/png;base64,${base64}`;
          await image.decode();
          const canvas = new window.OffscreenCanvas(image.width, image.height);
          const ctx = canvas.getContext("2d");
          ctx.drawImage(image, 0, 0);
          const cell = 24 * dpr;
          if (
            image.width !== cell * names.length ||
            image.height !== cell * sizes.length
          )
            throw new Error("Unexpected device pixel dimensions");
          return sizes.flatMap((size, row) =>
            names.map((name, col) => {
              const { data } = ctx.getImageData(
                col * cell,
                row * cell,
                cell,
                cell,
              );
              let ink = 0;
              let partial = 0;
              for (let i = 0; i < data.length; i += 4) {
                ink += 1 - data[i] / 255;
                if (data[i] > 0 && data[i] < 255) partial++;
              }
              const result = {
                name,
                size,
                coverage: ink / (size * dpr) ** 2,
                partial,
              };
              if (name.startsWith("close")) {
                // Sample both sides of the upper-left diagonal, excluding
                // the rounded end and intersection. Zero exposes the 1px staircase.
                const center = cell / 2;
                const start = center - Math.floor((size * dpr) / 4) + 1;
                let adjacent = 0;
                for (let y = start; y < center - 1; y++) {
                  for (const x of [y - 1, y + 1]) {
                    adjacent += 1 - data[4 * (y * cell + x)] / 255;
                  }
                }
                result.adjacentCoverage = adjacent / (2 * (center - 1 - start));
              }
              return result;
            }),
          );
        },
        { base64: png.toString("base64"), names, sizes, dpr },
      );
      await testInfo.attach(`coverage-${dpr}x.json`, {
        body: JSON.stringify(metrics, null, 2),
        contentType: "application/json",
      });
      for (const {
        name,
        size,
        coverage,
        partial,
        adjacentCoverage,
      } of metrics) {
        const label = `${name} ${size}px @${dpr}x`;
        expect(coverage, label).toBeGreaterThan(0.01);
        expect(coverage, label).toBeLessThan(0.5);
        // The 16px staircase still has partial pixels at the endpoints.
        expect(partial, label).toBeGreaterThan(0);
        if (size * dpr === 16) {
          // Equivalent fully painted pixels: ~14 for both chevron arms
          // (hairline regression: <10), ~8.5 for six dots (WebKit: >18).
          const ink = coverage * size ** 2;
          if (name.startsWith("chevron-")) {
            expect(ink, label).toBeGreaterThan(12);
            expect(partial, label).toBeGreaterThan(24);
          }
          if (name === "six-dot-grid" || name === "drag-handle") {
            expect(ink, label).toBeGreaterThan(6);
            expect(ink, label).toBeLessThan(12);
          }
        }
        if (name.startsWith("close")) {
          expect(adjacentCoverage, label).toBeGreaterThan(0);
          if (size * dpr === 16) {
            expect(adjacentCoverage, label).toBeLessThan(1);
          }
        }
      }
    });
  });
}
