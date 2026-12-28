# Design

`ShlzSelect` accepts a nonblank label, controlled string `modelValue`, readonly options with unique string values and nonblank labels, optional error, large/medium size, disabled/required/name/form attributes, and root data/class/style attributes. Exactly one empty-string option is required; it is explicit, not an implicit synthetic row.

The adapter renders the existing `.shlz-field` / `[data-shlz-select]` structure. Vue owns keyed option rows. One `SelectController` is created only after mount, destroyed before update and unmount, then recreated after update so its listeners always bind current rows. An update preserves the open state and restores focus to the same enabled option when it remains, otherwise to the projected selection or first enabled option. After each render it silently projects `modelValue`; an absent value projects the required empty option without mutating the parent.

The controller's native `input` then `change` pair remains observable. The adapter listens to hidden-input `change` and emits exactly one `update:modelValue`; the next Vue flush restores the parent's accepted or refused model. SSR renders matching closed markup and never touches browser globals.
