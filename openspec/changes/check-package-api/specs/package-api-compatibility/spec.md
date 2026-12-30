## Purpose

Protect existing core package consumers from accidental JavaScript and type regressions before release.

## ADDED Requirements

### Requirement: Compare installed public entry points

Local package smoke CI SHALL compare core ESM entry points and their declarations against a pinned built baseline and report differences by public path and symbol.

#### Scenario: Regression

- **WHEN** a public entry or runtime name disappears, a declared input type narrows or a callable no longer accepts previous inputs
- **THEN** the check fails with the affected path and change

#### Scenario: Compatible evolution

- **WHEN** a build adds a public name while changing only unexported implementation details elsewhere
- **THEN** the check reports the addition without failing or exposing private paths as API
