## Context

See `proposal.md` for motivation. `shlz-design-source/raw/svg/Bage.svg` is the primary authority and directly shows the 16px and 23px count families, 29px and 35px multi-character widths, circular 16px and 23px single-character forms, blue/inverted/neutral paint families, and a distinct dot family. The verified framework-neutral contract in `docs/components/badge.md` and `packages/styles/components/status-badge.css` exposes those forms as count and dot spans. It explicitly leaves count formatting, localization, business meaning, accessible context, and announcement policy to the application.

The optional `@shlz/vue` package already uses render-function modules, filtered attrs for non-interactive roots, matching-input SSR/hydration, a packed external consumer, and component-specific audit manifests. Badge has no behavior controller and must not make Vue foundational to the core contract.

## Goals / Non-Goals

**Goals:**

- Put a small typed interface at the Vue adapter seam that makes count and dot misuse difficult.
- Reuse existing CSS and retain the framework-neutral package as visual authority.
- Prove type, SSR, hydration, reactivity, semantics, source fidelity, consumer composition, occurrence classification, and content stress independently for Vue Badge.

**Non-Goals:**

- No Status adapter, formatter, localization, cap or `99+` policy, animation, live announcement, action, dismissal, tooltip, behavior controller, new token, or new CSS variant.
- No registry publication, Nuxt module, migration of existing applications, or claim that Vue evidence re-certifies another component family.

## Decisions

### Use one discriminated interface

Export the following public shape from a new Badge module and the package root:

```ts
export type BadgeSize = "small" | "medium";
export type BadgeCountTone = "blue" | "invert" | "neutral";
export type BadgeDotTone = "blue" | "neutral";

export type BadgeProps =
  | {
      kind?: "count";
      content: string;
      size?: BadgeSize;
      tone?: BadgeCountTone;
      label?: string;
    }
  | {
      kind: "dot";
      content?: never;
      size?: never;
      tone?: BadgeDotTone;
      label?: never;
    };
```

Count defaults are `kind: "count"`, `size: "small"`, and `tone: "blue"`; dot defaults to blue. Runtime prop declarations will support JavaScript consumption, warn in development for blank count content, and normalize only invalid JavaScript inputs to safe documented defaults. TypeScript remains the compatibility gate for contradictory combinations.

This is deeper than exposing `large`, `single`, and CSS modifiers as independent booleans: callers describe the intended representation, while the adapter owns the exact class mapping. Separate `ShlzCountBadge` and `ShlzBadgeDot` exports were rejected because they duplicate the shared static ownership contract and increase the package interface. A generic default slot was rejected because it cannot enforce content-bearing count versus empty dot modes and would permit interactive descendants.

### Derive compact count geometry from content

The adapter renders consumer-provided string content and applies compact geometry when `Array.from(content.trim()).length === 1`; otherwise it uses the standard minimum width. This keeps the source's one-glyph distinction behind the interface and avoids a contradictory `single` prop. Content must be nonblank after trimming; the adapter does not parse, cap, translate, or reformat it.

### Keep the root static and filter attrs

Both modes render one `span`; count uses `.shlz-badge`, dot uses `.shlz-badge-dot`. As with the existing Avatar adapter, only `class`, `style`, `id`, and `data-*` attrs pass to the root. The implementation filters listeners, `role`, `tabindex`, `aria-live`, and competing accessibility attrs so a Badge cannot silently become a control or announcer. There is no imperative handle because the interface promises no focus or action.

A trimmed count `label` becomes the root `aria-label`; a blank label is omitted. Dot has no label prop and is always `aria-hidden="true"`, matching the core guidance that meaningful dot context belongs beside it. The adapter emits no events and owns no application state.

### Reuse the established consumer and audit seams

Add the module/export/docs and a small Badge composition to the existing SSR Vue consumer rather than creating another application. The composition must include the complete 14-member visual set: 12 count combinations (`2 sizes × 3 tones × compact/regular content`) plus 2 dot tones. It must also expose one reactive count-to-dot flow, a named count, an unlabeled count inside a named parent, and three-plus-character/narrow stress.

Create a separate `vue-badge` audit manifest and stable Vue-root audit IDs, then link the Vue evidence from the existing Badge manifest without changing the existing HTML occurrence identities. The implementation pass must freshly inventory all Badge occurrences and classify executable fixtures, live consumers, inert diagnostics, and legacy/native substitutes before claiming the gate.

### Test through the public seam

The test matrix is:

| Layer            | Required proof                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Packed types     | valid union members compile; missing/blank-at-runtime content and every contradictory cross-mode type usage are covered   |
| Package/export   | ESM and declarations expose `ShlzBadge`, `BadgeProps`, and the named tone/size types without adding a dependency          |
| SSR/hydration    | independent server renders and matching hydration retain every count/dot root with no warnings                            |
| Reactive runtime | content, size, tone, label, and count↔dot replacement remove stale classes/content/semantics                              |
| Accessibility    | count naming/context ownership; dots hidden; no role/status/live/focus/control or forwarded click behavior                |
| Focused visual   | exact 16/23/10px heights or size, compact and standard minimum widths, typography, paint, border, and intrinsic expansion |
| Consumer/stress  | named parent composition, three-plus-character count, narrow layout, and no parent hit-target ownership                   |
| Audit/source     | `Bage.svg` traceability, Vue occurrence guard, manifest linkage, exact observed counts, and unchanged source digest       |

The implementation must declare the finite matrix as a harness closed set and supply per-member executable evidence. Existing source and Showcase tests remain regressions; they do not substitute for Vue runtime, hydration, or focused component evidence.

## Risks / Trade-offs

- [Runtime JavaScript can bypass the discriminated type] → Validate/warn in development, choose safe defaults, and exercise invalid runtime inputs without expanding the supported contract.
- [Automatic compact detection can misclassify complex grapheme clusters] → Define the supported rule as one trimmed Unicode code point and keep arbitrary prose/emoji outside Badge's count-oriented content contract.
- [An `aria-label` can duplicate surrounding context] → Keep it optional, document composition ownership, and test both named standalone and unlabeled nested counts.
- [Filtering attrs is less permissive than a generic span wrapper] → Preserve the static primitive contract; callers needing interaction compose Badge inside the native control.
- [Vue census changes existing verified evidence] → Use a dedicated Vue manifest and explicit parent-manifest linkage, then rerun both guards and report exact counts independently.
