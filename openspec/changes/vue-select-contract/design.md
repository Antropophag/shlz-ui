## Context

`packages/behaviors/src/select.ts` looks up current options by `data-value` on each `setValue`, throws for an absent value and derives the trigger text from the matched option. Its user path emits bubbling `input` then `change` on the hidden input. Initialization sets tab indices only once. `docs/components/select.md` requires an explicit option for an empty value. V04 (`packages/vue/src/input.ts`) establishes controlled string values, not the event source for this non-text control.

## Goals / Non-Goals

Decide the Vue ↔ controller seam without adding `ShlzSelect`, a new controller method or a production fixture. This is bounded discovery, not visual or component certification.

## Decisions

- The parent supplies `modelValue: string` and `options: readonly { value: string; label: string }[]` with unique values, nonblank plain labels and exactly one explicit `value: ""` placeholder. This is a caller precondition, not runtime validation. Identity is by value, not position. A missing model projects to the empty row without changing parent state. Restoring that value restores selection. Selecting the first real row or emitting a correction would silently change application data.
- Keep one controller and stable trigger, listbox and hidden input. Vue renders keyed rows (including `tabindex="-1"` on additions); after mount and reactive DOM updates, reconcile with silent `setValue` **even if only the label changed**. Do not bind a competing Vue-selected flag or recreate the controller on each edit. Reusing the live DOM avoids stale lookups and duplicate listeners.
- Treat the hidden input's `change` as the sole commit signal: emit one `update:modelValue` with its string, even on reselection. Preserve both native events without redispatch. Reconcile from the latest props after the Vue flush even when the parent makes no edit. An update-only watcher would miss rejection; listening to both native events would double-publish. Dispose of the probe controller on unmount.

## Risks / Trade-offs

The placeholder requirement buys a defined fallback without changing core or inventing a value. The probe covers settled state, not submission during a pending parent decision. V25 must independently resolve full field semantics, keyboard/focus during dynamic edits, SSR/hydration and lifecycle evidence. No existing public API changes or migration.

## Evidence

From a clean checkout:

```sh
npm ci
npx playwright install chromium
npm run generate && npm run build:packages
npx playwright test --config playwright.vue.config.js select-contract.spec.js
```

Compare the visible text, selected row, hidden value and actual event log before and after Vue flushes. Use the existing Vite server and public behavior import; no simulated controller or production Vue consumer changes.
