# TypeScript Testing

Use one main `__tests__/<ObjectName>.test.ts` or `.tsx` file. When unit and integration tests run separately, keep the integration cases in an `<ObjectName>.integration.test.ts` or `.tsx` file beside it using the project's existing runner conventions. Keep standard discovery patterns rather than adding a mixed suffix or runner configuration just to combine the files. `describe` uses the object name. Every `it` description is in Russian and states observable behavior. Test-local constants live in that object's `__tests__/static`; repeated cross-test mocks belong in the project's existing root test setup.

Prefer observable behavior over implementation details, avoid meaningless snapshot-only coverage, and reuse established infrastructure. Change testing configuration only when it is directly required by the in-scope test or production task.

## Case Discovery and Coverage

Before writing or changing tests, inspect the requested behavior, specification, public contract, affected production paths and consumers, and existing tests. Derive expected outcomes from that evidence independently of the current implementation's output. If the intended behavior remains materially ambiguous, clarify it rather than encoding a guess.

Build a compact case map for the authorized object or behavior. Identify all reachable, materially distinct scenarios: normal and alternative paths; equivalence classes and boundary values; empty, absent, invalid, and unsupported inputs where the boundary accepts them; observable errors and side effects. For stateful or asynchronous behavior, include applicable transitions, loading, retries, repeated actions, cancellation, cleanup, stale responses, and ordering or concurrency interactions. For UI, include applicable user interactions, disabled states, keyboard, and focus behavior. These are discovery prompts, not requirements to invent unsupported features or exercise unrelated objects.

Map every identified applicable case to an existing meaningful test or add coverage. Check relevant combinations when their interaction changes behavior. Use representative values or parameterized cases for equivalent inputs; retain distinct failure modes. Keep fixtures and setup minimal, not behavioral coverage. Do not stop at the happy path, the lines changed, or a coverage percentage. Record excluded or blocked cases with reasons; do not claim literal exhaustiveness over arbitrary inputs or unobserved behavior. Keep the case map in working context and report coverage and material gaps briefly; create no extra document unless requested.

Never obtain green results by deleting or skipping valid cases, weakening assertions, refreshing snapshots blindly, mocking away the behavior under test, or copying observed output into expected values without contract evidence. Mocks must model the dependency contract and exercise the subject's real decisions. Assert observable outcomes and relevant errors or side effects so the test can detect a plausible defect.

## Failing Tests and Regression Diagnosis

On failure follow [regression diagnosis](test-failures.md) before changing assertions.

## Completion

Review the case map against the tests, imports, types, descriptions, and file structure. Green results alone do not establish coverage or prove that a changed expectation is correct.
