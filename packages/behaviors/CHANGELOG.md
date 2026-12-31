# @shlz/behaviors

## 0.2.1

### Patch Changes

- 6706b75: Fix Modal and Drawer reopen behavior so focus stays inside the dialog and triggers retain `aria-expanded="true"` when a delayed close event arrives.
- 655d15f: Prevent pointer and keyboard activation of disabled Select options without changing the behavior of programmatic selection.

## 0.2.0

### Minor Changes

- 194b3e6: Complete Bar Chart presentation with eight-series support, nine explicit tones, source density and top contours, numeric axes, grouped period inspection, and above/below tooltips. Add a shared decorative palette-swatch factory and restore the chart widget's source empty illustration.

  Existing data, lifecycle calls and the first four positional color overrides remain supported. Consumers can opt into `series[].tone` and `presentation` without migrating existing calls; hover and keyboard inspection now disclose all visible series in a period.

- 722e70b: Consumers can pass an optional onExpandedChange callback to PopoverController to observe actual open and close transitions. Calling close on a destroyed controller no longer dismisses a replacement controller's panel.

### Patch Changes

- ef08d24: Consumers can safely destroy a stale Select controller without closing or deregistering a newer enhanced controller for the same root.
- 152bc95: Consumers can render a framework-agnostic grouped Bar Chart with stable data identity, pointer and keyboard inspection, series visibility controls, an accessible table alternative, and responsive local overflow.
- 91b97ca: Respect the locale's first day of the week in calendars on runtimes that expose `Intl.Locale.getWeekInfo()` instead of `weekInfo`.
- b43bf1d: Add private corporate GitLab release metadata and a governed fixed-version release pipeline. Runtime package interfaces are unchanged.

## 0.1.0

- Initial framework-neutral behavior package baseline.
