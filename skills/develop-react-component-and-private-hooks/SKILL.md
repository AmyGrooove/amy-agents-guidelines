---
name: develop-react-component-and-private-hooks
description: Use when creating, changing or reviewing React components, including JSX, props, local stores, helpers, SCSS Modules, use<Component> and other private hooks. Owns caller-only changes such as passing enabled. Skip mechanical API adaptations and standalone hooks.
---

# Develop React Component

## Responsibility and Activation

Create, change, or review a React component object and everything exclusively owned by it.

Activate for JSX, public props, behavior, accessibility, `use<Component>`, component-owned hooks, stores, helpers, internal components, and owned SCSS Modules. Do not activate for standalone hooks or Effector models, shared/global SCSS, story-only or test-only requests, or architecture without a component artifact. Keep incidental owned artifacts here; do not activate separate hook, Effector, TypeScript, or SCSS skills for them.

## Context and References

Start with the affected component and its props/behavior contract. For creation, establish the complete required object and search installed primitives; inspect a neighbor only for an unresolved convention. For a targeted change, follow only the affected owned hook/helper and relevant props usages. In a multi-step dialog, inspect the affected step and the shared state or navigation it relies on. Read styles/tokens for presentation changes, dictionaries for text changes, and tests/stories only to resolve relevant behavior.

Read [workflow and authority](../../references/shared/workflow-and-authority.md) once. Apply its activation conditions to [TypeScript and objects](../../references/shared/typescript-and-objects.md) and [project architecture](../../references/shared/project-architecture.md). Read [React](../../references/frontend/react.md) for affected JSX, props, component/hook structure, lifecycle, accessibility, or client boundaries; [SCSS](../../references/frontend/scss.md) for affected styles or layout; and [frontend text](../../references/frontend/frontend-text.md) for affected user-facing text. Read [Effector](../../references/frontend/effector.md) for affected component-owned Effector state or coordination; apply unit semantics without imposing standalone model placement. Read [Storybook](../../references/frontend/storybook.md) for authorized story work and [testing](../../references/shared/testing.md) for test authoring or failure diagnosis.

## Expected Result

For creation, produce the component with its required public props, owned logic and styles, accessible interaction, and public entrypoint. For a targeted change, update the affected parts. In either case, adapt necessary consumers. For a review, report findings within scope. Check the owned-hook contract against [React component objects](../../references/frontend/react.md#component-objects) when props or owned logic are affected.

When interaction changes, verify the primary action and applicable cancel or recovery path through the real component entry point. Check the resulting value or visible feedback and where focus lands when a control opens, closes, or disappears. For keyboard-driven composite controls, follow the applicable [WAI-ARIA pattern](https://www.w3.org/WAI/ARIA/apg/patterns/). For a modal, exercise Tab after the last control and Shift+Tab before the first to verify that focus cycles inside. Where async behavior is affected, exercise repeated activation or out-of-order results when either can change the outcome. Use an existing authorized preview when practical and report any material behavior left unverified.
