---
name: develop-mongoose-entity
description: Use when working on Mongoose entities, schemas, indexes, repositories, domain types/helpers or entity wiring. Skip endpoint DTOs, services, controllers and shared Mongo infrastructure.
---

# Develop Mongoose Entity

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Own the entity schema, collection options, indexes, virtuals, repository, domain types and helpers, entity module and public exports. Endpoint DTOs and response mapping belong to the endpoint. Shared Mongo infrastructure belongs to the infrastructure module.

Read [Mongoose](../../references/backend/mongoose.md). For creation check collection conventions, plugin defaults, repository base and module integration. Trace affected fields, queries, sorts, base methods and sessions. Match indexes to queries or constraints. Check existing records against changed defaults, required fields and uniqueness before assuming compatibility.

Use [NestJS](../../references/backend/nest.md) for entity module wiring and provider visibility, including changes that leave the schema and repository intact.
