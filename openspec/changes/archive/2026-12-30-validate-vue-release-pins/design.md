## Context

The generated branch is refreshed from main. A manual adjustment to #80 would disappear on the next preparation run.

## Goals / Non-Goals

Keep checks deterministic on the PR diff. Do not expand publication, grant permissions, change the generator or bypass approvals.

## Decisions

Compare parsed versions of both manifests at the same merge base and candidate used for the version diff. Construct expected objects from the base by replacing only four existing fields with the version validated by core policy. Compare all fields, including privacy and scripts. Reject missing inputs. A path-only exception would accept unrelated edits; comparing raw JSON would reject formatting differences.

## Risks / Trade-offs

New internal dependencies require deliberate policy updates. Cover both positive and adversarial examples with local Git fixtures; leave non-version PR checks unchanged.

## Migration Plan

Land the validator independently through normal review, regenerate the version PR, then approve CI for the verified new SHA. Reverting the validator restores rejection without changing registry state.
