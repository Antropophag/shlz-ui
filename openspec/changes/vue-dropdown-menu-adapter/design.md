## Context

One M-sized V23 seam on `722e70b`. The original `shlz-design-source/raw/svg/Dropdown menu.svg` (1339×2257) and `tools/tests/dropdown-source.test.mjs` confirm 200px and 216px families, 40px rows, 12px corners, white and #EEF0F4 rows, and a 200×340 scrolling example. Ten-pixel block padding is derived from repeated heights. Interaction causes are unknown in the SVG. The behavior and state mapping are repository decisions in `docs/components/dropdown-menu.md` and `docs/components/dropdown-source.md`.

## Goals / Non-Goals

Support the default 200px command stack and scrollable composition. Exclude wide/search compositions, separators, editable or nested controls, typeahead, placement collision handling, selection, controlled expansion and publication. Use no new visual tokens or business logic in the library.

## Decisions

- Follow Vue foundation conventions in `packages/vue/src/dropdown-menu.ts`. Reuse `packages/behaviors/src/dropdown.ts` and `packages/styles/components/dropdown.css` unchanged. The controller owns transient open/hidden DOM and dismissal, not a second Vue state machine. Vue renders constant initial closed attributes, stable keyed native buttons and patches application data. Mount once and destroy before unmount.
- Use a required text trigger and item labels for accessible names even with presentational slot content. Emit one command ID from native activation; no command is a form value. Use `useId` for hydration-safe menu association. Keep a stable row container, switching to the existing scrolling presentation beyond eight rows. Capture the focused identity before patching, recover only when focus was inside, and never steal outside focus on ordinary updates.
- Baseline census: `docs/component-audits/dropdown-menu.json` records ten non-Vue occurrences (six executable fixtures, two stress fixtures, two consumers), ten inert diagnostics and no unclassified substitute. Search of apps, packages and fixtures found no Vue implementation. Keep separate Vue evidence; no existing component inherits this status.

## Risks / Trade-offs

Native disabled state or DOM moves can drop keyboard focus. Verify updates, dismissal, Tab order and detached DOM via `tools/playwright-vue/dropdown-menu.spec.js` against `apps/vue-consumer/dropdown-menu.js`. Check SSR with `tools/vue-contract-oracle.mjs`, packed types with `tools/vue-package-smoke.mjs`, then source, census, integration, audit and repository guards. Record command counts, limits, CI and review state on the draft PR. The application must supply unique IDs, text alternatives, matching hydration inputs and room for the anchored menu.
