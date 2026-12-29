---
name: review-implementation
description: Use when completing nontrivial implementations, repeating self-review after corrections or rechecking on request. Skip plans, general questions and routine typos unless rechecking.
---

# Review Implementation

Use the [shared workflow](../../references/shared/workflow-and-authority.md) for scope, permitted checks and reporting. Reuse it if already loaded. A standalone recheck permits fixes only when requested.

1. Derive acceptance criteria and preserved behavior from requests, corrections and contracts.
2. Check requirements and omissions across in-scope changes, staged and new files. In trusted Git projects run [changed-line checks](../../scripts/checkChanges.mjs) via `node <script> <project> <relative paths...>` for TS/SCSS when available. Verify flags against project exceptions.
3. Trace consumers. Check regressions and rule violations. For fixes compare the original trigger before and after. For design verify [render evidence](../../references/frontend/design/critique.md). Reuse valid checks and target remaining risks.
4. Require a trigger, expectation and evidence per finding. Group consequences of one defect unless they persist after its fix. Separate risks. Discard preferences and speculation. Findings may be empty.
5. During authorized implementation stop when done or blocked. Investigate recurring failures before retrying. Batch confirmed fixes and always rerun affected checks, including after the last round.

Limit each request to three full reviews including the first. After fixes in rounds one and two recheck the complete result and interactions. After round three report remaining defects, blockers and verification gaps.

For review-only requests, report confirmed findings by impact with locations, or state that none were found.
