## Purpose

Preserve user ownership while allowing a checked PR merge to be executed on explicit instruction.

## ADDED Requirements

### Requirement: Scoped post-delivery merge

The agent SHALL leave delivery unmerged by default. Only an explicit user merge instruction identifying one PR or a finite, identifiable set of PRs SHALL authorize execution under the current target branch rules. The agent SHALL check each PR separately, respect branch protections, bind the operation to the verified head and verify the remote result.

#### Scenario: No instruction

- **WHEN** a PR is ready but the user only requested implementation
- **THEN** the PR remains open

#### Scenario: Authorized group

- **WHEN** the user names a bounded group of PRs and the next delivered PR is ready with passing required checks and reviews and no actionable feedback
- **THEN** the agent may merge that verified head through the hosting platform and confirms the remote outcome before continuing

#### Scenario: Human-only release merge

- **WHEN** a user instruction covers a version PR whose release rules require human merge
- **THEN** the agent leaves that PR open and reports the restriction

#### Scenario: Blocked merge

- **WHEN** authorization is unclear, the head changes, checks or reviews are pending, or a protection blocks merging
- **THEN** the agent stops and reports the blocker without bypassing it
