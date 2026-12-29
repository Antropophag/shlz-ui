## ADDED Requirements

### Requirement: Native draft

The Vue package root SHALL export ShlzComposer. The Vue Composer SHALL take required unique whitespace-free nonempty `id: string`, nonblank `label: string`, LF `modelValue: string`, optional `help: string` and boolean `disabled`, `readonly`, `invalid` defaulting false. A `.shlz-composer` section SHALL render the core label linked to that id, nonempty help at `${id}-help` referenced by aria-describedby, and frame with one `.shlz-composer__editor` textarea. True flags SHALL set root data-disabled, data-readonly and aria-invalid respectively to true and corresponding native disabled, readonly and aria-invalid on the textarea; false removes them. Disabled prevents focus even when readonly. Both locked modes SHALL suppress edit requests.

#### Scenario: Locked draft

- **WHEN** an invalid draft becomes readonly and then disabled
- **THEN** the named editor retains text and invalid semantics, first allowing focus without editing and then preventing focus

### Requirement: Edit requests

The only component event SHALL be `update:modelValue(value: string)` once per editable native input with the full untrimmed value. Enter SHALL remain a newline. During IME the surface SHALL retain pending text over rerenders and defer requests until compositionend, suppressing a matching trailing input. Outside composition each render SHALL display the parent value without echo; there SHALL be no automatic send or reset.

#### Scenario: Compose and replace

- **WHEN** composition spans a parent rerender, ends and a matching input follows
- **THEN** one committed string is requested and a subsequent parent replacement updates the editor silently

### Requirement: Consumer regions

Optional named slots SHALL each receive `{ disabled: boolean, readonly: boolean, invalid: boolean }`: toolbar inside the frame before the textarea, attachments after the frame, status then actions inside the footer. The corresponding core regions SHALL be omitted when absent, including an unused footer. Consumers SHALL own accessible toolbar markup, files, live policy and actions including disabling mutating controls for either lock. No editor or default slot SHALL replace the surface.

#### Scenario: Parent sends

- **WHEN** a parent action reads the accepted draft
- **THEN** the action runs once without a Composer submit event or draft reset

### Requirement: Server and instance lifetime

SSR SHALL render escaped draft text, labels, state and supplied regions without DOM access. Equal inputs SHALL hydrate in place without diagnostics or emissions. Composition state SHALL be instance-local and discarded on unmount without a late commit or retained global listeners.

#### Scenario: Reopen

- **WHEN** a hydrated draft unmounts mid-composition and a new instance mounts
- **THEN** the new instance displays only parent text and its first ordinary input emits once
