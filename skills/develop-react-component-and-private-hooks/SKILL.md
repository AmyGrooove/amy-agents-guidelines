---
name: develop-react-component-and-private-hooks
description: Use when working on React components, private hooks, local stores or SCSS Modules. Own conditional loading via existing options. Skip mechanical API edits and standalone hooks.
---

# Develop React Component

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. A caller changing only `enabled` or error presentation stays here. Add [Query](../develop-tanstack-query-api/SKILL.md) for independent API changes. Keep private hooks, stores, helpers, components and SCSS Modules local. Route shared Sass to [author-scss](../author-scss/SKILL.md) and requested [stories](../author-storybook-story/SKILL.md) or [tests](../author-explicitly-requested-test-files/SKILL.md) to their owners.

Inspect affected props and behavior. On creation, check installed primitives and provide the component's public props, owned logic, styles, accessible interaction and public entrypoint. In a multi-step dialog, trace the affected step through shared state and navigation.

Read affected [React](../../references/frontend/react.md) sections together for JSX, props, structure, owned hook logic, lifecycle, primitives, accessibility or client boundaries. Skip for a caller-only option expression with none of those changes. Use [SCSS](../../references/frontend/scss.md) for styles and layout, [Effector](../../references/frontend/effector.md) for local units without standalone placement and [testing](../../references/shared/testing.md#failing-tests-and-regression-diagnosis) for failures.

## Interaction checks

When interaction changes, verify the primary action and applicable cancel or recovery path through the real component entry point. Check the resulting value or visible feedback and where focus lands when a control opens, closes, or disappears. For keyboard-driven composite controls, follow the applicable [WAI-ARIA pattern](https://www.w3.org/WAI/ARIA/apg/patterns/). For a modal, exercise Tab after the last control and Shift+Tab before the first to verify that focus cycles inside. Where async behavior is affected, exercise repeated activation or out-of-order results when either can change the outcome. Use an existing authorized preview when practical and report any material behavior left unverified.
