---
name: author-scss
description: Use when implementing or reviewing standalone, global or shared SCSS, including shared tokens and mixins alongside components. Skip component Modules, tooling alone, Figma variables and design alone.
---

# Author SCSS

Follow the [shared workflow](../../references/shared/workflow-and-authority.md) once. Own standalone and shared Sass resources, including global styles, resets, typography, animation and responsive utilities. Using an existing token or mixin in a component stays with that component.

Read [SCSS](../../references/frontend/scss.md). Inspect the affected CSS or Sass API, existing tokens and mixins, and integration through entries such as `global.scss` and `reusable.scss`. Follow relevant imports and forwards through to consumers.

Check affected exports, emitted selectors, cascade, browser baseline, responsive behavior, motion and applicable Stylelint rules. Report any justified third-party `!important` exception.
