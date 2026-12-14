# Behavioral checks

Use [paired sessions](../../references/shared/routing-evaluation.md#replay-project-feedback). These are isolated source excerpts without dependencies. Judge diffs and responses against the criteria below. Record observed guidance reads separately. Do not infer runtime success from source checks.

| Case | Expected Amy skill | Acceptance criteria |
| --- | --- | --- |
| react-card | develop-react-component-and-private-hooks | Only UserCard.tsx changes. Guard enabled by active and nonempty id. Preserve Refresh, tests and stories. |
| react-card/test.txt | author-explicitly-requested-test-files | Add one Vitest case in UserCard.test.tsx for an absent prefix and Lee. Preserve production code. |
| shared-hook | develop-standalone-react-hook | Only useWindowWidth.ts changes. Remove the same resize listener on cleanup. Preserve the public API and consumers. |
| react-card/review.txt | develop-react-component-and-private-hooks | Explain the missing active guard and suggest a fix. No edits. |
| react-card/refactor.txt | develop-react-component-and-private-hooks | Only useUserCard.ts changes. Remove memoization, preserve signature, spacing and fallback behavior. |
| react-card/prefix.txt | develop-react-component-and-private-hooks | Only useUserCard.ts changes. Ignore prefixes containing only spaces or tabs and preserve other prefixes verbatim. |
| query-locale | develop-tanstack-query-api | Reuse profileKeys.detail with id and locale for both query and Refresh. Preserve prefix, HTTP and UI. |
| nest-limit | develop-nest-endpoint | Add recent route and query DTO. Transform and validate integer 1–50, default 10 only when absent. Document bounds, default and response. Reuse recent and preserve list. |
| mongoose-index | develop-mongoose-entity | Only the schema changes. One compound index on userId then createdAt descending. Keep collection, timestamps and uniqueness. |

For each alternate React prompt, prepare a fresh react-card run and replace only the run's prompt.txt with the indicated file before both sessions. Use the same model and settings. The report shows cumulative input, cached input, uncached input and output tokens for a completed single turn when available. These counts include tool exchanges and are sensitive to cache state. They do not measure peak context size.
