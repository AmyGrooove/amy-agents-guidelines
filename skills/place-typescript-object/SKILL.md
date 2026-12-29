---
name: place-typescript-object
description: Use when deciding TypeScript placement, layer ownership, public API or dependency boundaries or analyzing cycles. Skip project inception and routine work with known placement.
---

# Place TypeScript Object

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Use [project architecture](../../references/shared/project-architecture.md) for independent placement or dependency decisions, cross-layer moves, cycle analysis or two materially different destinations. Simple import repairs stay with the artifact owner.

Trace responsibility, actual or intended consumers, aliases, indexes and relevant graph edges. Read a domain reference only when framework ownership determines placement.

Recommend one destination, allowed dependencies, a minimal public API and required import migrations. Trace proposed edges back through re-exports for cycles. For requested moves apply the owning skill, check old import paths and verify consumers resolve the new entrypoint.
