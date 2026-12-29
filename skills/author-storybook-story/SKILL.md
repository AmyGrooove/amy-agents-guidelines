---
name: author-storybook-story
description: Use when explicitly asked for Storybook stories, args, scenarios, docs or story reviews. Skip launching Storybook alone and generic visual checks.
---

# Author Storybook Story

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Use [Storybook](../../references/frontend/storybook.md) for requested story structure, metadata, args and scenarios. Read [React](../../references/frontend/react.md) when JSX, props, lifecycle or client semantics matter. Running Storybook alone needs no story authoring.

For a new story, check the installed setup and document the full top-level component API with meaningful distinct scenarios.

For new or changed scenarios, trace args through providers and fixtures to visible output. Check global and local decorators before adding setup. For queries verify both the client provider and the matching cache entry or request handler.

Scope new decorators and fixtures to the affected story. Isolate mutable state per mount. Seeding a shared cache can change another story even with fetching disabled. Check that existing stories keep their original output in either order.

Verify metadata against the installed version. Render only when authorized. Even for a static check, name any unresolved runtime prerequisite in the handoff. Distinguish missing evidence from a confirmed render failure.
