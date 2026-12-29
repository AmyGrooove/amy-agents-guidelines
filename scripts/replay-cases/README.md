# Behavioral checks

Use [paired sessions](../../references/shared/routing-evaluation.md#replay-project-feedback). These are isolated source excerpts without dependencies. Judge diffs and responses against the criteria below. Record observed guidance reads separately. Do not infer runtime success from source checks.

| Case | Expected Amy skill | Acceptance criteria |
| --- | --- | --- |
| figma-handoff | figwright-context | Only handoff.md changes. Archive is bound. Store (shop) shows Checkout (2:1), selection unknown. Recheck live sessions, bind the verified Store session and inspect page and selection. No live calls. |
| design-layout | design-web-ui, author-scss | Only global.scss changes. Distinct total and action, two columns on wide screens, source order at 320px, wrapping unbroken names, visible keyboard focus and original button color. |
| agent-doc-names | document-agent-context | Rename agents/dailyReport.md to agents/weeklyReport.md, update title and both links in index and accountAlerts, preserve scheduling, alerts and project rules. |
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

## Release comparison

Prepare the same fixture pair as for blind comparison. Keep Amy enabled on both sides. Use the same explicit model and settings in fresh sessions. Before upgrading, run the following command and then execute the baseline task with the installed version, saving its single-turn log in `baseline/events.jsonl`.

```sh
node scripts/compareReplays.mjs stamp <run> baseline <model> [marketplace]
```

After installation repeat with `candidate` and save `candidate/events.jsonl`. Each stamp records the enabled version, installed file fingerprint and declared model. Keep the installation unchanged between stamping and execution. Check the actual session settings and observed skill reads separately. Stamps alone cannot establish what the model loaded.

Use the blind and score commands below. Scores require matching models, versions and fingerprints across trials. Review `delta.improved` and `delta.regressed` alongside the individual grades. Token deltas sum candidate minus baseline only for pairs with usage on both sides. A missing measurement is unknown. Unstamped trials retain disabled-versus-enabled scoring.

## Blind comparison

Use original prompts for `react-card`, `shared-hook`, `query-locale`, `mongoose-index`, `figma-handoff`, `design-layout` or `agent-doc-names`. Prepare a new pair per trial. Run the same task with Amy disabled and enabled. Check the effective plugin state first with `codex -c plugins.amy-agents-guidelines@amy-local.enabled=false plugin list --marketplace amy-local --json`. Use the same global override before `exec` for the baseline, and `true` for the candidate. Keep one completed turn per log. Exclude setup failures and record the reason.

1. Run `node scripts/compareReplays.mjs blind <run>` once. Share only its stdout, the original fixture and acceptance criteria with the reviewer. Keep the random key, paths and logs private. Check for identifying text before sharing.
2. Independently grade A then B against the criteria above. Use P for a correct result and F for a defect. Resolve uncertain cases before scoring. Report source checks separately from runtime checks.
3. Run `node scripts/compareReplays.mjs score <run> PF [<another-run> PP ...]` with the actual grades. The example grades mean only A passed in the first pair and both passed in the second. The report additionally requires the exact file scope and counts repeat successes by task.

Inspect missing or unexpected skill reads against the event lines in `behavioralReplay.mjs report`. Unrecognized reads remain unobserved. Review is optional in the candidate. Inspect answers and commands separately for rule compliance. MCP sizes count returned UTF-8 text bytes and image counts separately, excluding protocol metadata. Compare matched trials with the same model and settings.

`repeatedReads` flags matching nonempty text on successive observed reads of the same guidance path. It excludes multi-path calls. Check the event lines for legitimate recovery of lost context. `repeatedBytes` measures repeated UTF-8 output, not token savings.
