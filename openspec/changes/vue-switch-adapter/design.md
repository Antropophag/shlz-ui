## Context

`Switch.svg` shows #253D98 and #D1D8DF tracks. The 12 Switch variants in the Basic elements archive include 38×20 and 24×14 tracks, white 16 and 11.2px thumbs and disabled opacity 0.4. No Vue switch exists yet.

## Goals / Non-Goals

**Goals:** Immediate on/off changes, stable naming, SSR and native focus.

**Non-Goals:** No new styling, mixed state, storage, async confirmation or new core behavior.

## Decisions

Bind a native checkbox inside `label.shlz-switch`, not a button with replicated keyboard events. Use `role=switch`, boolean checked and native change. Keep the two CSS sizes and reduced motion behavior. Forward class/style to the label and native listeners to the input. Preserve the existing Checkbox contract separately because indeterminate and size conventions differ. No migration needed.

## Risks / Trade-offs

Conflicting attributes can override semantics. Reserve role, naming and checked state. Test packed declarations, SSR and adjacent hydrated settings, native event counts, reset and submission. Compare actual focus, thumb position, track paint, disabled opacity and narrow content for both sizes.
