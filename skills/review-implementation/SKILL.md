---
name: review-implementation
description: Use when completing nontrivial implementations, repeating self-review after corrections or rechecking on request. Skip plans, general questions and routine typos unless rechecking.
---

# Review Implementation

Use the [shared workflow](../../references/shared/workflow-and-authority.md) for scope, permitted checks and reporting. Reuse it if already loaded. A standalone recheck permits fixes only when requested.

1. Reconstruct the acceptance criteria from the request, corrections and applicable contracts. Identify the behavior that must remain unchanged.
2. Inspect the entire current change for this task, including new files and staged changes. Separate unrelated work. Match each requirement to evidence in the result and look for omissions even where the diff is empty.
3. Trace consumers. Check edge cases, regressions and rule violations. For design verify [render evidence](../../references/frontend/design/critique.md). Reuse valid checks and target remaining risks.
4. Confirm each finding with a concrete trigger, expected outcome and evidence of the discrepancy. Separate unverified risks from defects. Discard preferences and speculative improvements. A pass can have no findings.
5. During authorized implementation, stop early when no in-scope corrections are needed or progress is blocked. Investigate the root cause of recurring failures before retrying. Batch confirmed fixes and always rerun affected checks, including after the last round.

Allow at most three full review rounds per request, counting the initial review as round one. After fixes in rounds one and two, review the entire updated result, including interactions between fixes. After round three, report any remaining defects, blockers and verification gaps without starting another full review.

For review-only requests, report confirmed findings by impact with locations, or state that none were found.
