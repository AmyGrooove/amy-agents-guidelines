---
name: develop-effector-model
description: Use when working on standalone Effector models, stores, events, effects or sample wiring. Skip component stores and TanStack Query cache.
---

# Develop Effector Model

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Keep one cohesive model's stores, events, effects, `sample` connections, derived state and incidental pure helpers together. Component-exclusive units stay with their component. Query cache behavior belongs to the API.

Read [Effector](../../references/frontend/effector.md). Trace affected payloads and event flow through effects, APIs, scopes and providers. Expose the model's public units and verify declarative coordination, effect triggers, scope isolation and consumer integration.
