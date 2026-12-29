## ADDED Requirements

### Requirement: Private Vue consumer compatibility

The repository SHALL document the implemented Vue surface and verify packed consumption while preserving framework-free use.

#### Scenario: Install and use the adapter

- **WHEN** a consumer follows the guide
- **THEN** they can install compatible local packages, import ESM and scoped CSS and find props, events, slots and limits for all 28 components

#### Scenario: External project

- **WHEN** the Vue smoke consumes local tarballs outside the workspace
- **THEN** it checks declarations and server rendering including Select without publication

#### Scenario: Standalone assets

- **WHEN** the existing core package smoke runs without the adapter
- **THEN** standalone CSS and behavior exports remain accessible to HTML and PHP consumers
