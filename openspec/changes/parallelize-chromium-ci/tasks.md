## 1. CI scheduling

- [x] 1.1 Set the Chromium CI invocation to two workers and verify the workflow with actionlint.
- [x] 1.2 Wait for the complete catalog in shared icon setup and check the previously flaky test without retries.
- [x] 1.3 Verify identical full test discovery and compare the same functional sample under both worker limits.
- [x] 1.4 Verify overlay setup waits for readiness with repeated stale-owner tests on two workers without retries.

## 2. Regression evidence

- [x] 2.1 Check failure propagation and prove the prior workflow differs only by the worker argument.

## 3. Final verification

- [x] 3.1 Inspect the complete diff for scope and validate OpenSpec strictly before publishing the candidate.
