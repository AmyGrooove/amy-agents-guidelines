# Failing Tests and Regression Diagnosis

Preserve [assertion and mock integrity](testing.md#case-discovery-and-coverage). Diagnosis alone never authorizes test edits.

When a test fails, inspect the failure, relevant test and production diffs, contract, fixtures, mocks, and setup before changing assertions. Establish whether recent work caused it and whether that work intentionally changes the required behavior. Use available before-state evidence or an authorized isolated comparison without overwriting existing user changes. If attribution is uncertain, report it rather than guessing.

- If recent changes violate behavior that must remain valid, keep the contractual expectation and fix the responsible component or other production code within the authorized scope. Preserve the failing regression test or add the missing case when test edits are authorized. If the necessary production repair is outside scope, report the blocker instead of weakening the test.
- If an authorized requirement intentionally changes behavior, update the affected test only when test edits are authorized; otherwise report the mismatch and offer the scoped update. Preserve coverage of contracts that remain valid and explain the requirement justifying a changed expectation.
- If the test, mock, fixture, or environment is defective, establish that cause using the contract and project evidence and correct it only within the authorized scope. A test failure alone is not proof that either the test or production code is wrong. Separate pre-existing failures from regressions.
