# Small icon raster audit (#135)

Compared generated sprites from `ec7b5d1` (before the two corrections) and `d4e7b76` (byte-identical to the measured `a69b77e` build). The [methodology](icon-methodology.md) separates Figma geometry from the sprite-only rendering decision. No browser flags or consumer CSS changes are needed. Consumers must serve the updated **sprite**, not a cached copy or a standalone SVG.

![Unfiltered enlargement of paired browser crops, original on the left and corrected on the right, with 20px, 24px and 2x controls](icon-raster-comparison.png)

## Observations

At 16 CSS px and DPR 1, the Close and Check diagonals regain intermediate edge pixels. Vertical chevrons, Edit and Link no longer look washed out. WebKit's six-dot drag handle stops rendering at roughly twice its intended ink weight. These are observations of the compared builds, not a guarantee of identical browser pixels.

| Relative coverage error at 16px, before → after | Chromium     | Firefox      | WebKit       |
| ----------------------------------------------- | ------------ | ------------ | ------------ |
| close-remove                                    | 40.2 → 7.8%  | 40.2 → 7.5%  | 8.9 → 1.3%   |
| checkmark                                       | 32.4 → 10.9% | 32.3 → 10.4% | 9.6 → 0.6%   |
| chevron-up                                      | 31.7 → 5.9%  | 31.9 → 6.0%  | 11.5 → 0.8%  |
| drag-handle                                     | 5.1 → 5.7%   | 5.3 → 6.5%   | 120.4 → 0.3% |

For each glyph and engine, average each 3×3 block of the **original** DPR 3 capture into a reference pixel. With black on white, coverage is 255 minus grayscale intensity. Divide the sum of absolute differences from reference by its total coverage. This diagnostic can exceed 100% and is not a perceptual score or a universal threshold.

Not every numerical difference improved. At DPR 1, Chromium's worst increase was 2.9 percentage points for Arrow Left MD at 20px and 1.2 for Close at 24px. No new visible staircase appeared in those paired crops. At DPR 2 and 3, the largest per-glyph mean absolute change across all three sizes was below one grayscale level (0–255) in every engine. The small drag-handle trade-off in Chromium and Firefox was accepted for the WebKit correction.

## Scope and limitations

- Playwright 1.62.1 on macOS, headless Chromium 151.0.7922.34, Firefox 153.0 and WebKit 26.5. Emulated DPR 1, 1.25, 1.5, 2 and 3; 16, 20 and 24 CSS px. No physical monitor, OS scaling or browser toolbar zoom inference.
- 297 external sprite symbols including aliases, in 40px cells, aligned at the top left. Black on white and white on black, retaining source-colored paints. No empty cell in the 26,730 final combinations. On white, exactly 24 symbols changed per engine across the matrix. The sprite grew by 80 bytes. These backgrounds test paint, not full application themes or contrast compliance.
- A separate 16px CSS `zoom` probe at 100/125/150/200% kept Close, Chevron Up, Checkmark, Link, Edit and Drag Handle visible in all three engines. A horizontal 0.5px shift changed all 297 rasters at 24px/DPR 1; this is not evidence that rounding container positions improves them.
- At 24px/DPR 1, 234 standalone files under `dist/icons` were also compared inline. Before the correction, four Chromium mismatches (Bar Chart Square Plus and the Setting family) and six WebKit mismatches (Arrow Opened/Closed names and size variants) differed by at most 7 grayscale levels; Firefox had none. After the sprite-only correction the counts are 24, 30 and 4 respectively. Standalone bytes intentionally remain source-faithful, not visually interchangeable at every scale.

## Repeat the focused checks

Run `npx playwright test icon-raster.spec.js icon-slots.spec.js` for the default Chromium checks. The raster test records device-resolution PNGs and attaches per-cell measurements. The slot tests check relative centering in Notification, Table and an open Dropdown at 375 and 1440px. Vue sizing and accessible-name checks run via `npx playwright test -c playwright.vue.config.js icon.spec.js`.

To repeat the three-engine raster check locally, install the matching Playwright browsers and run the following from the repository root. This does not change smoke selection or the CI browser matrix.

```sh
config=$(mktemp ./icon-audit.XXXXXX)
mv "$config" "$config.mjs"
config="$config.mjs"
trap 'rm -f "$config"' EXIT
printf '%s\n' 'import base from "./playwright.config.js";' \
  'export default {...base, projects: ["chromium", "firefox", "webkit"].map(browserName => ({name: browserName, use: {browserName}}))};' > "$config"
npx playwright test -c "$config" icon-raster.spec.js
```
