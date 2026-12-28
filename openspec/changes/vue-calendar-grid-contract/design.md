## Context

V36 is a bounded integration decision for #92, not a component release. `docs/components/calendar-grid.md` and the Calendar Grid OpenSpec changes define the native table and disclosure contract. `packages/behaviors/src/calendar-grid.ts` changes the button and target **before** dispatching `shlz:calendar-grid-disclosure`. Both public setters also dispatch, even for equal state. Vue compares old and new virtual nodes, not the controller's DOM writes.

## Goals / Non-Goals

Prove parent authority through SSR, hydration, interaction, rerender and teardown using Vue 3.5 and `@shlz/behaviors/calendar-grid`. Leave the native table, its data and IDs with the consumer. No calendar computation, date selection, new state store, package changes, Nuxt, visual delta or V37 gate.

## Decisions

- Use a controlled `expandedIds` input and a single `disclosure` request, not a second local model or a second click handler. A scoped default slot can read `isExpanded(id)` to bind both sides of each pair. The fixed test host in `tools/fixtures/calendar-grid-vue-probe.js` models that projection directly; it is not an exported adapter.
- Require one button per target and stable, document-unique consumer IDs. Preserve the existing temporal group, separate date header, row header and cell associations. The consumer passes the same ordered content and initial expansion to the server and client. Never infer initial state from the DOM or clock.
- Create one controller on mount and destroy it before unmount. Treat its root event as a request, not an accepted parent change. Reconcile the affected pair after the Vue flush, reading the latest parent input even if it did not change. Set the attributes silently: calling controller setters would publish another request. A prop watcher alone cannot detect rejection.

## Risks / Trade-offs

The native event describes the controller's provisional state. Observers requiring the committed state must read the parent after Vue settles. The probe covers valid stable pairs, not malformed slot markup, replacement of the grid root, or a full component API. V37 owns adapter typing, consumer evidence and independent component verification.

## Evidence

After `npm ci` and `npx playwright install chromium`:

```sh
npm run generate && npm run build:packages
npx playwright test --config playwright.vue.config.js calendar-grid-contract.spec.js
node --test tools/tests/calendar-grid.test.mjs tools/tests/date-picker-calendar-readiness.test.mjs tools/tests/*census*.test.mjs
```

`tools/playwright-vue/calendar-grid-contract.spec.js` renders the same host in Node and hydrates that markup in Chromium using the existing Vite server. Classify its one test-only fixture separately from Showcase, Data Workspace and plain HTML; do not promote the Vue roadmap or certify an adapter.
