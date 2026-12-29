## ADDED Requirements

### Requirement: Chart content

The Vue root SHALL export ShlzBarChart, BarChartProps and BarChartData. Required data, plotLabel, legendLabel, tableLabel, tableCaption and categoryLabel SHALL drive the existing controller. Legend actions SHALL emit visibilityChange with the visible string IDs once per change.

#### Scenario: Inspect workload

- **WHEN** a reader hides a series
- **THEN** the plot reflects remaining IDs and the table retains the visible values

### Requirement: Server and lifecycle

Requests SHALL independently render escaped category, series and display values without browser globals. Matching hydration SHALL preserve all server nodes without warnings and hide fallback content after enhancement. Replacing data or labels SHALL update without synthetic events. Unmount SHALL destroy the controller.

#### Scenario: Replace and remount

- **WHEN** a report changes dataset and then remounts
- **THEN** new labels and values appear and the fresh controller starts with all series visible
