---
name: author-scss
description: Use when implementing or reviewing standalone, global or shared SCSS, including shared tokens and mixins alongside components. Skip component Modules, tooling alone, Figma variables and design alone.
---

# Author SCSS

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Own standalone and shared Sass, including resets, typography, animation and responsive utilities. Using an existing token or mixin stays with the component.

Read [SCSS](../../references/frontend/scss.md). Inspect the affected CSS or Sass API, existing tokens and mixins, and integration through entries such as `global.scss` and `reusable.scss`. Follow relevant imports and forwards through to consumers.

Check exports, emitted selectors, cascade, browser baseline, motion and Stylelint. For shared breakpoints inspect a consumer just below, at and above the threshold for gaps or overlapping rules. Justify third-party `!important` exceptions.
