---
name: amy-init
description: Use when explicitly invoked to initialize or refresh Amy project documentation, design context and feedback with ongoing maintenance. Skip application scaffolding and ordinary documentation requests.
---

# Amy Init

Follow [document-agent-context](../document-agent-context/SKILL.md) for all documentation and verification. An invocation requests setup unless the user asks only for advice or a preview. Change only agent documentation and its routes.

## Select scope

Inspect applicable instructions, existing routes, repository boundaries, manifests, entrypoints and API consumers under the selected folder. Identify the product from evidence. Ask only if the intended roots or scope remain materially ambiguous. Never expand to siblings outside the selected folder.

- In one repository use its existing documentation structure or one map with routes to the parts present. Connect shared API contracts to their producers and consumers.
- For separate repositories of one product under a common folder, initialize each selected repository locally so it works when opened alone. Record verified integration points using stable contract names. Avoid dependencies on sibling paths or a parent guide.
- A bare invocation covers project documentation, feedback and [design context](../../references/frontend/design-context.md) where a UI exists. Skip design and Figma for a backend alone. Use linked Figma sources read-only when available. Continue with verified code when disconnected.
- Honor narrower requests. Design alone adds only design documentation and its route. Feedback alone enables its file and route. Project documentation includes feedback unless excluded.

## Set up once

Reconcile the selected documentation with current sources in place. Preserve user rules, feedback, custom paths and independent guides. Reuse equivalent instructions and leave accurate files untouched.

In each applicable `AGENTS.md`, include a concise standing instruction for the selected scope alongside its routes. For project documentation, use the following meaning, adapted to the local paths and constraints.

> During authorized implementation, verify affected agent documentation against current sources and update it in the same task. Include newly introduced reusable capabilities and contracts in the map, creating a linked topic only when needed. Correct stale facts encountered in scope, check affected consumers and links, and leave unrelated documentation alone.

For design, require the same targeted maintenance of affected design entries after authorized UI or design changes. For feedback, use the conditional correction route. Respect existing restrictions and report any conflict. Verify each root independently and report enabled scopes, paths and gaps. Maintenance runs during agent work without a separate sync command. External edits have no background watcher.
