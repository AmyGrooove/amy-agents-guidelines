---
name: author-explicitly-requested-test-files
description: Use when the user requests TypeScript test files or cases to be written, repaired or reviewed. Skip production fixes, verification and test execution.
---

# Author TypeScript Test

## Responsibility and Activation

Require an explicit request or accepted offer for test work. For ordinary verification, stay with the production owner and stop here.

## Context and References

Check the production contract and affected cases. Establish placement, runner and reusable fixtures on creation. For edits, inspect only relevant setup, mocks, fixtures and dependencies. Read callers for unresolved interactions.

Read [workflow](../../references/shared/workflow-and-authority.md) once and [testing](../../references/shared/testing.md) for test design, assertions, coverage and failure diagnosis. Apply workflow conditions to [TypeScript](../../references/shared/typescript-and-objects.md) and [architecture](../../references/shared/project-architecture.md). Consult the tested artifact's reference only for unresolved behavior.

## Expected Result

For review, report defects and coverage gaps without editing tests. For authoring, cover applicable cases within scope. Report actual results or execution limits and mark blocked or uncovered cases as partial.
