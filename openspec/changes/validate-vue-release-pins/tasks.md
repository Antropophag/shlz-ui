## 1. Version PR contract

- [ ] 1.1 Reproduce #80 in a local Git fixture and verify the original CLI rejects its valid four-pin update.
- [ ] 1.2 Implement narrow manifest checks and verify the same CLI accepts that fixture while rejecting extra metadata, unrelated files, missing inputs and incorrect versions.

## 2. Regression and delivery

- [ ] 2.1 Document the private consumer boundary and run focused release and ordinary intent tests, including a replay of the generated version diff.
- [ ] 2.2 Verify strict OpenSpec validation and repository checks, then record review and delivery evidence in a draft PR referencing #172 and #80. Do not publish or merge.
