---
name: document-agent-context
description: Use when updating requested agent docs or AGENTS.md routing, maintaining affected existing topics, or capturing actionable user corrections in enabled feedback files. Read-only work creates no docs.
---

# Document Agent Context

## Purpose and Audience

Maintain project memory for future coding agents. Write `AGENTS.md` and agent documentation in English regardless of the user's language. The documents are operational context, not user documentation: help an agent find existing capabilities, reuse their APIs, understand entity relationships and contracts, and avoid duplicate or incompatible implementations. Keep facts concise, specific, and linked to production sources. Documentation helps locate code; inspect current code before relying on a claim.

Read [workflow and authority](../../references/shared/workflow-and-authority.md) once.

## Creation and Maintenance Boundary

Create the project-wide map only on a direct user request to initialize or generate agent documentation. An existing `AGENTS.md` alone does not authorize creating an index. A newly created project may receive agent documentation when the user's request includes it; project creation alone does not require documentation.

Treat a documented subject as an entity, capability, integration, or contract already described in `AGENTS.md` or its routed agent documentation, not merely a source file that already exists. During authorized implementation, automatically update affected existing documents when the behavior, fields, API, dependencies, or constraints of a documented subject change. Add newly discovered details to that subject's existing document when they help future agents use or change it correctly. Update existing incoming routes when needed. Load this skill for maintenance only when those existing facts need updating or useful new facts have been established; an implementation edit that leaves documentation accurate adds no documentation route. This maintenance needs no separate prompt.

Do not document a newly introduced subject just because implementation created it, even if a related area is documented. Do not create a new topic, area, or project-wide map without a user request. If an existing shared contract changes because of the new subject, keep that already documented contract accurate, without turning the new subject into a new topic. If an existing document cannot remain accurate without a new file, finish the implementation and suggest that specific addition.

## Structure and Routing

Use the location explicitly requested by the user. Otherwise follow the existing agent-documentation route in the applicable `AGENTS.md`, including routes such as `docs/agents/index.md`. Default to `agents/index.md` when initializing without an existing route. Migrating an existing map requires a request.

Follow the project's naming rule or the consistent convention in its routed agent docs. Default to lowercase `kebab-case` when neither settles the name. Preserve fixed names such as `AGENTS.md`. On an authorized rename, update incoming links to the exact new spelling and casing. Preserve required paths and the documentation root.

- Root `AGENTS.md`: concise project orientation, core capabilities and boundaries, important working rules, and a relative link to the selected index. Make it useful on its own while keeping details in routed documents.
- Root index: project-wide capability map and conditional routes to independently meaningful areas.
- `<area>/index.md` under the selected documentation root: the area's responsibilities, available APIs or entities, and routes to its topics or subareas.
- Topic documents: actionable facts about a capability, entity, integration, or contract, with links to production entrypoints and consumers.

Group by responsibility, domain, or integration instead of mirroring every source directory. Each route says when to read its target and uses a relative Markdown link. Route by task intent and affected source paths where useful. Every topic must be reachable from the root index. Indexes guide selection without repeating topic details. Avoid placeholders and empty directories.

On requested initialization, inspect the project's significant production areas and existing documentation to identify reusable mechanisms, important entities, entrypoints, dependencies, and constraints. Cover the significant capabilities at a useful level, without cataloging every file or copying implementations. Ask a focused question only where the evidence leaves a material decision unresolved. Do not assume a capability is absent merely because it is missing from the map.

## Feedback from User Corrections

On requested documentation initialization or adoption of this workflow, create the feedback file beside the project's agent-doc index, following any explicit destination and the project's naming convention. Its default name is `agent-feedback.md`. Add a conditional relative link in the applicable `AGENTS.md` so agents find feedback for the affected area before implementation or when handling a correction. Use a title alone when there are no entries. The route enables routine capture in the project. Explicitly requested capture may use an existing agent-docs directory without initializing a map or adding a route.

- Capture direct user corrections with a likely future use. Check relevant project guidance and active plugin coverage before adding an entry. Write one short entry with the trigger, corrective action, and an observable check. Add a source or symbol when needed to apply it. Merge repeated feedback and omit one-off instructions, raw chat text, and sensitive details. Feedback is contextual evidence. Use [codify-rule](../codify-rule/SKILL.md) for explicit requests to establish a standing rule.
- Keep project-specific reminders and exceptions in `agent-feedback.md`. Put generalizable plugin gaps in the source checkout's [plugin-feedback.md](../../plugin-feedback.md) when writable and in scope. Verify the checkout from its maintenance instructions and configured local marketplace or an explicit source path. Use a `For the plugin` section in the project file for pending transfer and retry during relevant maintenance. Generalize entries before transfer so they reveal no project-specific details. Remove the pending copy when the transfer is verified and keep any distinct reminder still needed in the project. If the plugin already gives the right direction but the agent keeps missing it, record a concrete discovery, wording, or verification gap when supported by the correction.
- When maintaining feedback, merge duplicates and remove resolved or obsolete entries within the affected scope. Check the active installed skill, route, and reference before deleting a project reminder now covered by the plugin. Confirm the same trigger, scope, and exceptions. Keep any distinct local constraint and any reminder still needed until the fix is available. Do the same for an applicable project rule or documented contract that already provides the decision.
- When authorized to maintain the plugin, consult its backlog and address relevant entries in the owning skill, reference, or verification workflow. Check representative cases and remove entries already covered, implemented and verified in source, or no longer applicable. Keep unresolved gaps actionable. Use only the verified source checkout for edits and follow its release workflow.

### Closing Repeated Misses

When feedback shows repeated misses of an applicable rule, verify its application before closing the entry as covered or fixed in either feedback file. Reproduce the original trigger on a representative task in a fresh agent session and a disposable workspace. Use the candidate guidance through its normal discovery route. Give the agent the task and ordinary project context, omitting the feedback under test, the previous correction, and the expected action. Inspect the resulting diff, answer, or tool actions against the entry's observable check.

For a miss, inspect the relevant session events in order: skill read, applicable reference read, then the action and its verification. Use a completed read as evidence, and mark stages unobserved when the record is incomplete. Cite the event or diff that shows the first divergence. Keep the feedback entry free of raw transcripts.

Fix the evidenced cause in the owning guidance and rerun from fresh context. Keep the entry open when the run fails, is unavailable, or leaves the result unverified. When closing it, include the guidance version or revision and the observed result in the maintenance report. Keep a short reusable case in the existing evaluation catalog when useful and possible without project details.

## Content for Agent Decisions

For each documented subject, preserve what a future agent needs to make the next change: what exists, where its public or internal API starts, when to reuse it, what it depends on, which entities or consumers connect to it, and which invariants or pitfalls govern changes. Include concrete source paths and symbol names. For example, an email area should identify the existing send path and its contract so an agent checks it before implementing another sender.

Record only facts established by inspected production sources. Distinguish observed behavior from intended behavior and resolve disagreements against current code. Avoid stale negative claims such as an unqualified assertion that a feature does not exist. Do not duplicate Amy standards, library manuals, obvious code, task transcripts, secrets, or human-facing tutorials. Preserve user-authored rules. When creating the map, migrate only relevant project knowledge from an oversized root `AGENTS.md`; retain its rules and brief project orientation.

Put each project fact at its owning topic and link to it from other routes. Prefer a reuse cue with the existing entrypoint, contract, and relevant exception. Link to the specific definition or consumer that lets an agent verify the claim quickly.

## Working Method and Verification

Read applicable instructions and the root index when present, then follow only task-relevant routes. If a route is missing or stale, inspect the needed production code directly. During implementation, check whether changed subjects already have documentation; maintain only the affected existing documents and routes. A routine code change does not trigger a repository-wide documentation audit.

Check that changed routes resolve, topics remain reachable, reading conditions discriminate between tasks, and factual claims match inspected production sources. After a rename, search for references to the old path. Check for duplication and contradictory instructions.
