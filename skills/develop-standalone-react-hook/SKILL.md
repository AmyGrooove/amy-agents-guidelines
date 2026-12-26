---
name: develop-standalone-react-hook
description: Use when working on standalone React hooks. Verify callers. Route use<Component> and private hooks exclusively to the component skill.
---

# Develop React Hook

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Check callers to establish independent reuse. A separate file or a test import is insufficient. Component-private hooks, TanStack Query hooks and pure utilities stay with their respective owners.

Read [Standalone Hooks](../../references/frontend/react.md#standalone-hooks) for inputs, returns, dependencies, subscriptions, effects, cleanup and providers. Add [client boundaries](../../references/frontend/react.md#primitives-accessibility-and-client-boundaries) when affected. Preserve lifecycle behavior and expose a minimal public entrypoint on creation.
