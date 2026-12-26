---
name: develop-nest-endpoint
description: Use when working on NestJS HTTP endpoints, controllers, request/response DTOs, application services, mapping or endpoint wiring. Skip entity artifacts and standalone infrastructure.
---

# Develop Nest Endpoint

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Own the HTTP contract, controller, validated inputs, response DTOs, mapping, application service, multi-repository coordination and endpoint module.

Also use [develop-mongoose-entity](../develop-mongoose-entity/SKILL.md) when the task changes or reviews an entity-owned artifact, including domain types, helpers or module wiring. Calling an existing repository alone stays here. Consult [Mongoose](../../references/backend/mongoose.md) when persistence or session semantics need investigation.

Use [NestJS](../../references/backend/nest.md) for controller, service, DTO, validation, auth, lifecycle or wiring changes. Read [backend contracts](../../references/backend/backend-contracts.md) for creation or affected request, response or error semantics and [backend text](../../references/backend/backend-text.md) for affected messages.

Check the affected route, prefix, version, guards, decorators, global configuration, OpenAPI metadata and module integration. Verify the HTTP contract through the service and relevant repository calls, including session propagation.
