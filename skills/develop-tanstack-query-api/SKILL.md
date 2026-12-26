---
name: develop-tanstack-query-api
description: Use when TanStack Query hooks, requests, mutations, types, keys or invalidation need work. Skip React callers controlling fetch timing, standalone fetch and backend.
---

# Develop TanStack Query API

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Keep the raw request, request and response types, hook and cache key together for one API object. Export the raw request and query or mutation hook. Standalone requests outside such an object follow their own owner, falling back to [develop-typescript-object](../develop-typescript-object/SKILL.md).

Read [TanStack Query](../../references/frontend/tanstack-query.md) for request and hook structure, keys, cache, cancellation or mutations. Trace key consumers and matching invalidations. Own mechanical caller updates. Check completeness and cache separation. Changed key signatures trigger the workflow's TypeScript rules. Key-only edits skip HTTP guidance.

For creation or changes to requests, responses, errors or transport, read [backend contracts](../../references/backend/backend-contracts.md). Check DTO and error compatibility, the request utility and applicable authentication and cancellation behavior.
