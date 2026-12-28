## Context

`shlz-design-source/raw/svg/Documents.svg` is the primary visual authority. Its Document specimens establish the 55px body, 38px visual, 12px radius, and default/hover/error presentation; `Description Files` and wider history compositions confirm filename/action usage. The verified framework-neutral contract in `docs/components/file-row.md` keeps width consumer-owned, makes the filename—not the row—the primary target, and permits native trailing actions. `packages/styles/components/file-row.css` already implements that contract. The private Vue package currently has no File Row adapter or Vue-native substitute.

## Goals / Non-Goals

**Goals:** Put the existing composition behind one typed Vue interface; keep native navigation, accessible naming, reactivity, SSR/hydration, teardown, long-content containment, and application command ownership testable through that interface.

**Non-Goals:** A file/upload/preview/download engine; whole-row activation; editing; disabled-row state; automatic file-type inference, metadata formatting, URL creation, fallback, or command execution; changes to core styles or the design source; publication or Document Row adaptation.

## Decisions

### Use a data interface, not markup slots

The public interface is:

```ts
type FileRowVisual =
  | { kind: "image"; src: string }
  | { kind: "icon"; name: IconName; spriteUrl: string };

interface FileRowAction {
  id: string;
  label: string;
  icon: { name: IconName; spriteUrl: string };
  disabled?: boolean;
}

interface FileRowProps {
  name: string;
  href?: string | null;
  meta?: string;
  visual?: FileRowVisual;
  actions?: readonly FileRowAction[];
  target?: string;
  rel?: string;
  download?: string | boolean;
  error?: string;
}

interface FileRowHandle {
  readonly element: HTMLDivElement | null;
  readonly primary: HTMLAnchorElement | HTMLSpanElement | null;
}
```

The adapter emits `action(id: string, event: MouseEvent)`. Nonblank names, unique nonblank action IDs, and nonblank action labels are caller invariants documented by the interface; the implementation trims only values whose blankness changes the rendering branch (`href` and `error`). Root native attributes are limited to `id`, `class`, `style`, `data-*`, and appropriate `aria-*` context so listeners cannot accidentally turn the row into a control.

This is a deeper module than exposing internal class names through visual/action slots: callers provide stable file data and command identities while the adapter owns correct composition. Arbitrary slots were rejected because they would move decorative semantics, action-button structure, and audit invariants back into every consumer. A single `onOpen` callback was rejected because native anchors already own navigation.

### Keep navigation and commands separate

A nonblank `href` selects an anchor with `target`, `rel`, and `download`; otherwise the same complete filename is a span. The root never receives a click or keyboard handler. Actions are native `type="button"` controls using `ShlzIcon` decoratively and emit intent only; applications perform removal, download, analytics, or other effects. This prevents nested controls and preserves the core ownership seam.

### Reuse existing visual contracts without inference

The adapter emits the established `.shlz-file-row*` structure and imports no CSS. Image visuals always receive empty alternative text; sprite visuals use `ShlzIcon` without a label. The filename is always complete text with the same value in `title`, allowing CSS ellipsis without shortening the accessible content. `meta`, file type, display formatting, and URLs are passed through as application data. No extension parser or fallback policy is added.

### Bind errors deterministically for SSR

A nonblank error sets `aria-invalid="true"`, renders `.shlz-file-row__message`, and associates the primary element through a Vue SSR-stable ID. Blank error content removes the message, invalid state, and description together. This keeps the existing 73px error composition without introducing a general validation model.

### Verify the public seam at every applicable level

Packed-package tests cover exports, declarations, valid usage, and invalid compile fixtures. The existing SSR consumer gains one application-owned attachment flow plus a focused matrix for link/read-only, image/icon/no visual, metadata, enabled/disabled/multiple actions, error changes, and reactive replacement. Browser checks cover native keyboard behavior, event identity/count, no root activation, hydration, exposed handles, remounting, real hover paint, exact body/visual/error geometry, accessibility names, 220px long-name stress, and the shared occurrence guard. Existing plain HTML File Row tests remain regression evidence rather than being rewritten.

## Risks / Trade-offs

- [The structured action list is less open-ended than slots] → It deliberately covers the verified icon-button contract; a future source-backed action kind requires its own interface change.
- [Caller-provided duplicate IDs make command identity ambiguous] → Document uniqueness as an interface invariant and include a development-time guard or deterministic rejection if repository conventions support it during implementation.
- [Caller-provided URLs can fail or navigate externally] → Keep loading, security policy, fallback, and effects application-owned; prove only native attributes and decorative rendering.
- [Generated error IDs can mismatch across SSR] → Use Vue's SSR-stable ID facility and test server render plus hydration before accepting the implementation.

## Migration Plan

Add the adapter and exports without changing existing modules. Extend the isolated package consumer and the existing Vue consumer/audit surfaces, then run focused and aggregate checks. Rollback is removal of the additive export, adapter, fixtures, and evidence; no stored data or existing consumer migration is involved.
