---
name: develop-nest-endpoint
description: Use when working on NestJS HTTP endpoints, controllers, request/response DTOs, application services, mapping or endpoint wiring. Skip entity artifacts and standalone infrastructure.
---

# Develop Nest Endpoint

Follow the [workflow](../../references/shared/workflow-and-authority.md). Own HTTP contracts, controllers, validation, DTOs, mapping, application services, repository coordination and endpoint modules.

Add [entity guidance](../develop-mongoose-entity/SKILL.md) for entity edits or reviews (including types, helpers and wiring). Existing repository calls stay here. Consult [Mongoose](../../references/backend/mongoose.md) for persistence or session questions.

Read [responsibilities](../../references/backend/nest.md#modules-and-responsibilities) for controllers and services, [boundaries](../../references/backend/nest.md#dtos-and-boundaries) for DTOs, validation and wiring. Limit architecture to backend and imports. Skip unrelated TypeScript sections.

Read [backend contracts](../../references/backend/backend-contracts.md) for creation or affected request, response or error semantics and [backend text](../../references/backend/backend-text.md) for affected messages.

Verify route, prefix, version, guards and module integration. Trace a valid request and a boundary case through global pipes, decorators, services and repositories. Check sessions and compare status and body with OpenAPI.
