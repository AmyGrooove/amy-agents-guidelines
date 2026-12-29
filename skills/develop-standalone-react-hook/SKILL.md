---
name: develop-standalone-react-hook
description: Use when working on reusable React hooks or shared lifecycle logic. Exclude component-private hooks and TanStack Query APIs.
---

# Develop React Hook

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Establish independent use from the requested API or production callers. A separate file or test import alone is insufficient. Keep private hooks with their component and pure utilities with their owner.

Read [Standalone Hooks](../../references/frontend/react.md#standalone-hooks) and affected [client boundaries](../../references/frontend/react.md#primitives-accessibility-and-client-boundaries). Preserve lifecycle semantics and expose a minimal entrypoint. For subscriptions check changed inputs, unmount and remount for stale or duplicate callbacks.
