---
name: develop-standalone-react-hook
description: Use when a standalone React hook needs work. Check callers first. For use<Component> and private hooks use develop-react-component-and-private-hooks alone.
---

# Develop React Hook

## Responsibility and Activation

Create, change or review independently reusable React hooks with state, subscriptions, effects or lifecycle. A separate file or a test import does not establish independence. For component-owned hooks, TanStack Query or pure utilities, stop here and follow the owner.

## Context and References

Inspect inputs, returns and affected lifecycle. Search for reusable hooks on creation. Check consumers for observable changes, providers/client boundaries and installed React versions where relevant.

Read [workflow](../../references/shared/workflow-and-authority.md) once. Follow its conditions for [TypeScript](../../references/shared/typescript-and-objects.md) and [architecture](../../references/shared/project-architecture.md). Read [React](../../references/frontend/react.md) for affected structure, lifecycle, cleanup, dependencies or client boundaries.

## Expected Result

Preserve the agreed contract, lifecycle and cleanup. Include required owned artifacts and a minimal public entrypoint on creation.
