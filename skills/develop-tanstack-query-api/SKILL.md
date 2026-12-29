---
name: develop-tanstack-query-api
description: Use when developing or reviewing TanStack Query requests, hooks, types, mutations, keys or invalidation. Skip caller-only loading or display changes, standalone fetch and backend.
---

# Develop TanStack Query API

If only the component decides when to fetch or how to display results via an existing API, stop here. Use [React](../develop-react-component-and-private-hooks/SKILL.md) without loading API references.

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Keep the raw request, types, hook and key together. Own mechanical caller updates. Route standalone requests without a specific owner to [TypeScript](../develop-typescript-object/SKILL.md).

Read [TanStack Query](../../references/frontend/tanstack-query.md). For key changes vary each relevant input and check which entries should share data. Trace consumers and invalidations to confirm intended matches and exclusions. Apply TypeScript rules to changed signatures. Key-only edits skip HTTP guidance.

For creation or changes to requests, responses, errors or transport, read [backend contracts](../../references/backend/backend-contracts.md). Check DTO and error compatibility, the request utility and applicable authentication and cancellation behavior.
