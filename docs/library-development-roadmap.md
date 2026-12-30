# Library development roadmap

Checked on 2026-12-30 against [main at 142cd7b](https://github.com/Antropophag/shlz-ui/commit/142cd7bef75602064df2a91782e92275849e89f8). The numbered milestones below retain their original order.

## Delivery status

- **Core — versioned, not published.** [PR #80](https://github.com/Antropophag/shlz-ui/pull/80) set tokens, icons, styles and behaviors to `0.2.0`. The [local candidate check](https://github.com/Antropophag/shlz-ui/issues/172#issuecomment-8197492863) verified packing and installation, not registry availability.
- **Vue — private, optional adapter.** [#173](https://github.com/Antropophag/shlz-ui/issues/173) retains separate versioning. The [adapter manifest](../packages/vue/package.json) pins core `0.2.0` for adapter `0.1.0`. [PR #196](https://github.com/Antropophag/shlz-ui/pull/196) verified the same tarballs with Vue `3.5.0` and `3.5.42`, including strict types and SSR. See the [consumer guide](components/vue.md). Vue is not a fifth release package.
- **Registry activation — blocked.** [#172](https://github.com/Antropophag/shlz-ui/issues/172) tracks milestone 6. The protected `release` environment and live recovery exercise are still outstanding.
- **Application pilot — waiting for activation.** [#174](https://github.com/Antropophag/shlz-ui/issues/174) tracks milestone 7. A local package or Showcase test is not a deployment in an existing application.

## Ordered work

1. **Classify existing component and composition records** — completed by PR
   #64.
   Reconcile unresolved source records with committed reusable components,
   composition evidence, and explicit consumer-ownership boundaries. Retain
   `unresolved` whenever the proof is incomplete.
2. **Classify source extraction diagnostics** — completed by PR #65. Separate
   extraction defects, source ambiguities, and harmless diagnostics from the
   product backlog without changing `shlz-design-source/`. The committed index
   supports 44 node-level diagnostic units and two archive-level skipped-instance
   cohorts whose multiplicities account for all 91 reported instances.
3. **Optimize showcase loading** — completed by PR #66. The delivered change reduces
   initial JavaScript from 1,088,896 to 8,359 bytes (99.23%), keeps initial
   font bytes unchanged at 219,500, limits CSS growth to 0.27%, and makes zero
   initial image or generated source-reference requests.
4. **Resolve accessibility-versus-fidelity policy** — completed by PR #67.
   Active production text takes precedence when source paint fails WCAG 2.2
   SC 1.4.3; source facts stay immutable and explicit semantic overrides carry
   the repository decision. PR #67 covered Field and Modal (#13 and #25).

   The [later contrast correction](component-audits/status-empty-contrast-report.md)
   resolved two separate findings without changing the original artwork:
   - [Status](component-audits/status.json): six foreground overrides bring the
     minimum across nine paints on supported light surfaces to 4.7807:1.
   - [Empty State](component-audits/empty-state.json): the supporting text role
     brings the minimum for secondary titles and descriptions to 4.575:1.

   These results do not cover custom overrides, unsupported backgrounds or
   other uses of the legacy secondary text token. See the [contrast policy](accessibility-source-contrast.md).

The component work that an earlier version of this roadmap queued after step 4
was already delivered before the roadmap was written:

- File Upload / Drop Zone was implemented by PR #54 and brought back to the
  authoritative full-surface source composition by PR #55. Its independent
  component manifest records runtime, accessibility, focused visual,
  responsive/content-stress, consumer, and occurrence evidence.
- Message Thread and History Timeline were implemented as independent reusable
  modules by PR #57. The implementation deliberately did not force a shared
  domain model; ordering, synchronization, persistence, and application
  semantics remain consumer-owned.
- Card with action, Report card, and Cover were implemented as three bounded
  framework-neutral compositions by PR #56. Their evidence does not establish
  or require a generic Card API.
- Composer / Rich Text Toolbar was implemented as a framework-neutral shell by
  PR #58. Editing state, command execution, sanitization, and persistence
  remain consumer-owned.
- Date Picker, Calendar Grid and Planner Schedule already have independent
  reusable contracts and manifests. Comment Feed, Dashboard, Chart Widget and
  Bar Chart are also present in the current inventory. Their individual limits
  remain authoritative; a chart surface does not imply an unrestricted chart
  engine or application dashboard framework.

## Next milestones

5. **Reconcile current planning and completion claims** — addressed by PR #68.
   The current-state documentation is aligned with merged component manifests;
   dated wave reports remain historical evidence and retain their original
   baselines.
6. **Release readiness: policy and pipeline implemented; activation pending.**
   The [release contract](../openspec/changes/define-release-readiness/specs/release/package-release-readiness/spec.md)
   and merged pipeline PR #70 establish fixed-set SemVer, Changesets, private
   corporate GitLab distribution, exact-package verification and rollback.
   [Preparation operations](release-preparation.md) records recovery of the
   version-PR permission failure. Successful preparation is not publication.
   Live activation remains in [PR #72](https://github.com/Antropophag/shlz-ui/pull/72):
   configure the protected `release` environment, provision registry coordinates
   and separate read/publish credentials, select approved test versions and a
   rollback target, then prove partial resume, exact installation, promotion
   and rollback. Record redacted evidence before advancing milestone 7.
7. **Run a real consumer pilot.** Integrate packed packages into one existing
   application after live activation and use the result to validate installation,
   update, CSS ordering, framework-adapter, accessibility, and migration
   contracts. The application remains validation evidence, not design
   authority.
   Select one application and bounded workflow explicitly. A useful proposed
   scope is filtered table → record detail → edit form with dates and files.
   Acceptance includes installing and upgrading exact published package sets,
   CSS coexistence, controller teardown/re-entry, keyboard/focus behavior and
   migration instructions. Existing Showcase consumers and historical
   ServiceDesk research do not by themselves pass this milestone. If the pilot
   uses Vue, verify the adapter separately and retain the neutral core.
8. **Close icon provenance in bounded cohorts.** Use [#186](https://github.com/Antropophag/shlz-ui/issues/186)
   to distinguish standalone assets from sets and require reproducible matches. Keep ambiguous
   identities unresolved and do not treat provenance bookkeeping as new
   component delivery.
9. **Add public components only from proven reusable demand.** A source record
   or application screen alone is insufficient. Require a repeated consumer
   need, a framework-neutral ownership seam, source/contract evidence, and the
   component completion gate.

## Sequencing rule

The release path is preparation → protected GitLab activation → real consumer
pilot → general-consumption assessment. Milestone numbers remain stable for
existing references. Activation waits for its existing material decisions and
OpenSpec contract; this roadmap does not approve arbitrary versions or supply
corporate credentials. No PR merge is implied.

Independent quality and evidence work can proceed while activation inputs are
pending, in this priority order:

| Priority | Bounded change                           | Acceptance boundary                                                                                                                                                                                                                                                                 |
| -------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1       | Browser and assistive-technology support | PR #83 adds seven shared smoke workflows in Chromium, Firefox and WebKit. The bounded Windows/NVDA matrix and execution conditions are recorded in [browser and screen-reader evidence](accessibility-support.md); browser smoke is not AT evidence or a general conformance claim. |
| P1       | Current specs and completion records     | [#176](https://github.com/Antropophag/shlz-ui/issues/176): reconcile completed changes individually, sync actual behavioral deltas and archive only after their own verification.                                                                                                   |
| P2       | Source mappings and icon provenance      | Reconcile delivered components with residual source mappings and process individual icons separately from component sets. Preserve unresolved identities where proof is missing.                                                                                                    |
| P3       | Additional components or adapters        | Require repeated consumer demand, an explicit ownership seam and independent component completion evidence.                                                                                                                                                                         |

The [coverage matrix](component-audits/source-library-coverage.json) reports
117 unresolved records out of 195. Under `Icons` there are 102 individual
components and two sets (`Arrows` and `Icon button`). This grouping does not
establish how many standalone assets need provenance work. The [inventory](component-audits/project-inventory.json)
contains 84 `VERIFIED` families, including adapters and source-only evidence.
Neither count measures independently shipped components.

### First icon provenance group (#186)

On 2026-12-30 at `b2481d6`, the [normalized manifest](../packages/icons/normalized/manifest.json)
contained 244 entries. The first group is the 16 original files under
`UI Kit – Basic elements/icons/sidebar/`, not every output categorized as sidebar.
The [executable mapping](../tools/tests/sidebar-icon-provenance.test.mjs) records
normalized paths and Figma node IDs. Run `node --test tools/tests/sidebar-icon-provenance.test.mjs`.

The check verifies the original SHA-256 and normalized geometry, then compares
same-name standalone ZIP exports byte for byte after removing only the loose
SVG's single ID-only group and path IDs in memory. Dimensions, paint and path
data must agree. Nested groups (`Logout`, `setting tool circle`, `user`) stay
unconfirmed. A name alone cannot distinguish the three `user` records.

- Group without a proven link: **16 → 3**. The 13 unique links leave **102 → 89**
  standalone records without proof from this audit. Matching `Icon32` does not
  resolve its meaning.
- Coverage dispositions remain **117 → 117** unresolved out of 195, including
  102 standalone Icons and the two sets. Source identity alone does not establish
  implementation coverage. No SVG, rasterization or package change was needed.

## Refreshing this snapshot

After a version PR, activation, pilot or audit update, record the inspected
`main` SHA and date. Compare the package manifests, linked issue outcomes and
inventory with the claims above. Recheck contrast with `node --test tools/tests/status-empty-contrast-source.test.mjs` and, after `npm run build`,
`npx playwright test tools/playwright/status-empty-contrast.spec.js` on Linux.
Resolve relative links from `docs/`, verify GitHub targets and keep dated
reports tied to their original revisions.

Consumer findings may reorder provenance cohorts or identify a new component
candidate; they do not make application code design authority. Existing plans
and branches remain user history until a dedicated reconciliation records
whether each is resumed, superseded, archived, or left untouched.
