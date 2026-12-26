# Project Architecture

Frontend and backend are independent projects. Never assume a monorepo. In either chain a layer may import any layer to its right, never to its left. Apply [placement and imports](#placement-and-imports) with the relevant chain.

## Frontend

`app → pages or routes → entities → providers → shared`

- `app` owns initialization and framework adapters. Pages or routes compose screens.
- `entities` owns project-specific domain code, APIs, constants, types and components.
- `providers` supplies portable support services and wrappers. `shared` contains portable reusable code.

Next.js uses `src/app` as a thin App Router adapter and keeps route implementation in `src/routes`. Rendering and client-boundary rules belong to the React reference when those subjects are in scope.

Vite uses `src/main.tsx`, `src/pages`, and a `RoutesProvider` composition boundary. Lazily load non-trivial top-level route pages by default; small fallbacks and route shells may remain eager.

Preserve the existing form stack, validation approach, and browser requirements. In a new project, add no form dependency before a real form requires it and the user approves it. Without a project baseline, target current Baseline Widely Available features across stable desktop and mobile Chrome, Edge, Firefox, and Safari; progressively enhance or provide a fallback for newer non-critical behavior.

## Backend

`app → endpoints → entities → infrastructure → shared`

- `app` initializes and composes. `endpoints` owns controllers, application services, DTOs and endpoint logic.
- `entities` owns domain schemas, repositories, types and helpers.
- `infrastructure` provides portable services. `shared` contains portable primitives.

## Placement and Imports

Infer destinations from ownership, portability and dependency direction. Ask only for materially different valid alternatives.

- Across objects use aliases and the target's public `index.ts`. Same-layer imports must preserve ownership. No deep imports or cycles.
- Within an object use exact relative imports, never its own index or a parent barrel like `..`.
- Export the main runtime object and externally required public types or units only. No layer-wide barrels or internal props, constants, helpers, hooks or implementation details.

Resolve a same-layer cycle by moving orchestration upward or extracting a genuinely shared primitive to the lowest valid layer. A shared public type belongs to the lowest-layer object that owns its meaning and is consumed with `import type` through that object's public API. If that export would cycle, create a dedicated type object in the lowest common allowed layer only when genuinely shared; never use a deep import or layer-wide type barrel as a bypass.

## Minimal New Projects

Before writing, establish frontend, backend, or both as separate projects; Next.js or Vite; package manager; first domain modules and real files; and approved dependencies. If frontend versus backend or Next.js versus Vite is unresolved, ask.

Create only package metadata, TypeScript and required framework configuration, real entry points, aliases used by real imports, configuration typing used by real code, and first real artifacts. Do not pre-populate empty shared, UI, provider, infrastructure, or feature areas. Do not add generic lint, formatting, testing, CI, container, deployment, or placeholder configuration by default. CORS and a global route prefix require a concrete consumer or URL convention.
