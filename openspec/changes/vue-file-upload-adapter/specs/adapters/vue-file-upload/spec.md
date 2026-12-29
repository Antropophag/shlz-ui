## ADDED Requirements

### Requirement: Parent-owned commands

The Vue boundary SHALL render `files: readonly { id: string; name: string }[]` in parent order with unique stable IDs, and emit only requests: `remove(id)` for an enabled row action and `select({ source: "input" | "drop", files: readonly File[] })` for selection. It SHALL NOT mutate or optimistically replace the list, manage uploads or echo prop changes. Disabled state SHALL disable the native picker and removal actions.

#### Scenario: Duplicate names and rejected removal

- **WHEN** two entries share a name and the parent ignores removal of the second
- **THEN** only the second ID is requested and both remain until the parent changes files

### Requirement: Transient native selection

The boundary SHALL synchronously snapshot each nonempty enabled own-root `shlz:file-upload-files` from its own input once, preserving File identities and order without retaining FileList or exposing DOM references. It SHALL clear native selection with the empty value before input callbacks, never write dropped files to the input and ignore empty changes, cancellation and nested roots.

#### Scenario: Repeated native choice

- **WHEN** the same file is chosen twice
- **THEN** each change requests selection once with an independent array and an already empty picker

#### Scenario: Drop

- **WHEN** multiple files are dropped and drag data expires
- **THEN** the ordered snapshot remains usable and the native selection is unchanged

### Requirement: Browser lifetime

SSR SHALL render a deterministic root, native file input with stable explicit id and associated label, and parent metadata without browser globals or file serialization. Hydration SHALL reuse the input, mount one FileUploadController and bridge per root and destroy both on unmount without mutating app state.

#### Scenario: Detached surface

- **WHEN** a surface unmounts during drag
- **THEN** drag state clears and detached changes or normalized events produce no commands

### Requirement: Public adapter composition

`@shlz/vue` SHALL expose ShlzFileUpload with required input id, label, spriteUrl and files, optional disabled and error, a native multiple picker, cloud icon, accessible error and keyed File Row remove actions.

#### Scenario: Parent reports error

- **WHEN** error text is supplied
- **THEN** the input is invalid and described by that text without replacing the input
