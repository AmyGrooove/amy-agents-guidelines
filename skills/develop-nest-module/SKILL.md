---
name: develop-nest-module
description: Use when working on standalone NestJS infrastructure/composition modules, services, guards, pipes, filters or decorators. Skip entity or endpoint artifacts and pure helpers.
---

# Develop Nest Module

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Own standalone infrastructure and composition modules, services, guards, pipes, filters and Nest decorators. Entity and endpoint skills own their respective modules. Pure utilities stay outside this skill.

Use [NestJS](../../references/backend/nest.md) for module metadata, providers, lifecycle and framework integration. Read [backend contracts](../../references/backend/backend-contracts.md) for affected transport contracts and [backend text](../../references/backend/backend-text.md) for affected messages.

Trace imports, providers and exports into consuming modules. Verify dependency injection, visibility, graph edges and affected lifecycle behavior against the relevant Nest and Fastify versions.
