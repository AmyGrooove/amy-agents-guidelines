---
name: develop-effector-model
description: Use when working on standalone Effector models, stores, events, effects or sample wiring. Skip component stores and TanStack Query cache.
---

# Develop Effector Model

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Keep one model's units, wiring and incidental pure helpers together. Component-only units stay local. The API owns server cache.

Read [Effector](../../references/frontend/effector.md). Trace the triggering event, sampled state and payload through effects to consumers. Check which updates must leave the effect idle. For scoped models verify provider wiring and that an event in one scope leaves the other unchanged.
