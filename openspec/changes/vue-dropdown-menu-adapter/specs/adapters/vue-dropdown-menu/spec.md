## Purpose

Expose an application command menu to Vue consumers without introducing Vue into the reusable core.

## ADDED Requirements

### Requirement: Typed command interface

`@shlz/vue` SHALL export `ShlzDropdownMenu`, `DropdownMenuProps`, `DropdownMenuItem`, `DropdownMenuSlots` and `DropdownMenuHandle`. Required `label` and readonly `items` SHALL provide the trigger name and commands with string `id`, `label` and optional boolean `disabled`, `current`. Optional `disabled` disables the trigger. Native attributes and listeners SHALL target the single root. The optional `item` slot receives `{ item }` for non-interactive presentation. The handle exposes native `trigger` and `menu`. There SHALL be no selected value or open model.

#### Scenario: Packed and invalid inputs

- **WHEN** a packed consumer checks the interface and its `onCommand` listener
- **THEN** typed commands, slots and refs are accepted, missing labels and numeric IDs are rejected, and blank labels, blank or duplicate command IDs throw TypeError at render

#### Scenario: Native semantics

- **WHEN** commands are rendered inside a form
- **THEN** a named type=button trigger controls a named menu with native type=button menuitems outside sequential tab order, disabled items have native and ARIA disabled state, current is metadata only, and custom presentation preserves each accessible name

### Requirement: Controller-owned interaction and application commands

The adapter SHALL use the existing Dropdown controller for opening, navigation, focus return and dismissal. Only enabled command activation SHALL emit `command` once with its current string ID. The application owns resulting state; the adapter SHALL NOT submit forms or implement application actions.

#### Scenario: Keyboard and focus

- **WHEN** Enter, Space or ArrowDown opens the menu, or ArrowUp opens it from the trigger
- **THEN** focus goes to the first enabled command or respectively the last, arrows wrap, Home and End reach enabled boundaries and disabled commands are skipped

#### Scenario: Activation and dismissal

- **WHEN** an enabled command is activated by pointer, Enter or Space, or Escape dismisses the menu
- **THEN** it closes with focus returned to the trigger and only activation emits a command

#### Scenario: Pointer and Tab

- **WHEN** pointer activation toggles the trigger, an outside pointer dismisses the menu or Tab leaves the trigger or commands
- **THEN** the menu follows that interaction without an emitted command, focus trapping or forced outside focus return

### Requirement: Reactive command content

The adapter SHALL update labels, availability, order, current metadata and item slot content without recreating the trigger or menu, emitting synthetic commands or closing a usable open menu.

#### Scenario: Focused command changes

- **WHEN** commands reorder, or a focused command is removed or disabled while open
- **THEN** focus follows the same enabled ID if present and otherwise moves to the first enabled command; navigation and activation use the latest data

#### Scenario: No usable commands

- **WHEN** disabled becomes true or the list is empty or entirely disabled
- **THEN** the menu closes and the trigger is disabled until available again; ordinary updates do not pull focus from outside

### Requirement: Lifecycle and visual integration

The adapter SHALL render a closed menu without browser globals, hydrate stable native associations, attach only on mount and destroy on unmount. It SHALL preserve the existing 200px default surface, 40px minimum rows and source-backed scrolling composition for more than eight commands.

#### Scenario: Independent instances and teardown

- **WHEN** multiple menus hydrate and one is repeatedly unmounted while open and remounted
- **THEN** server nodes and unique associations survive hydration without warnings, detached controls are inert and the next mount has exactly one active interaction path

#### Scenario: Source and stress evidence

- **WHEN** the Vue application opens the menu, hovers, presses, focuses and disables items, then renders long labels and many commands in a narrow viewport
- **THEN** real states use shared paint and geometry, current presentation remains independent of activation, and the 340px shell scrolls to the final command without horizontal overflow for wrapping text
