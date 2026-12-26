---
name: document-agent-context
description: Use when asked for agent docs, design Markdown for future chats or AGENTS.md routing, maintaining documented contracts or mandated coverage, or capturing enabled feedback. Skip ordinary lookups and read-only review.
---

# Document Agent Context

## Purpose and Audience

Read [workflow](../../references/shared/workflow-and-authority.md) once. Write English operational guidance for future coding agents, including `AGENTS.md`. Help them find capabilities, reuse APIs and understand relationships without duplicating implementations. For requested design docs or existing design map maintenance follow [design context](../../references/frontend/design-context.md). Design-only setup covers that system and its route.

## Creation and Maintenance Boundary

Initialize a project-wide map only on direct request, including in new projects. Project creation and existing `AGENTS.md` alone grant no such authority.

During authorized implementation maintain affected subjects already described in `AGENTS.md` or routed docs only when existing guidance needs updates or new facts help future agents. Update changed behavior, fields, APIs, dependencies, constraints, useful new facts and affected incoming routes without another prompt. A source file's existence alone does not document its subject.

Cover new capabilities only on request or explicit applicable `AGENTS.md` instruction. Prefer existing entries. Without that authority keep shared contracts accurate but add no new subject, topic or area, even in related docs. If accuracy requires a new file, finish implementation and suggest the specific addition.

## Feedback from User Corrections

Follow [feedback rules](references/feedback.md) for project documentation initialization (except design-only), workflow adoption, requested capture, enabled corrections, feedback maintenance and plugin upkeep. For feedback alone skip documentation structure and content.

### Closing Repeated Misses

Before closing repeated misses, [verify the original trigger in a fresh session](references/feedback.md#closing-repeated-misses).

## Structure and Routing

Use the location explicitly requested by the user. Otherwise follow the existing agent-documentation route in the applicable `AGENTS.md`, including routes such as `docs/agents/index.md`. Default to `agents/index.md` when initializing without an existing route. Migrating an existing map requires a request.

Follow the project's naming rule or the consistent convention in its routed agent docs. Default to lowercase `kebab-case` when neither settles the name. Preserve fixed names such as `AGENTS.md`. On an authorized rename, update incoming links to the exact new spelling and casing. Preserve required paths and the documentation root.

- Root `AGENTS.md`: concise project orientation, core capabilities and boundaries, important working rules, and a relative link to the selected index. Make it useful on its own while keeping details in routed documents.
- Root index: project-wide capability map and conditional routes to independently meaningful areas.
- `<area>/index.md` under the selected documentation root: the area's responsibilities, available APIs or entities, and routes to its topics or subareas.
- Topic documents: actionable facts about a capability, entity, integration, or contract, with links to production entrypoints and consumers.

Group by responsibility, domain, or integration instead of mirroring every source directory. Each route says when to read its target and uses a relative Markdown link. Route by task intent and affected source paths where useful. Every topic must be reachable from the root index. Indexes guide selection without repeating topic details. Avoid placeholders and empty directories.

On requested project-wide initialization, inspect the project's significant production areas and existing documentation to identify reusable mechanisms, important entities, entrypoints, dependencies, and constraints. Cover the significant capabilities at a useful level, without cataloging every file or copying implementations. Ask a focused question only where the evidence leaves a material decision unresolved. Do not assume a capability is absent merely because it is missing from the map.

## Content for Agent Decisions

Give each fact one owning topic. Link other routes to it. State reuse conditions, entrypoints, APIs, dependencies, consumers, invariants, exceptions and pitfalls. Cite concrete source paths and symbols. Verify against current production code or design sources. Distinguish observed and intended behavior. Avoid stale absence claims, copied standards, manuals, obvious code, transcripts, secrets and tutorials. Preserve user rules and brief project orientation when moving relevant knowledge out of oversized `AGENTS.md`.

## Working Method and Verification

Follow applicable instructions and the root index, then relevant routes. Inspect production code directly for stale or missing guidance. Limit maintenance to affected subjects. Verify reachability, route conditions, factual accuracy, consistency and duplication. Search for old paths after renames.
