---
name: design-web-ui
description: Use when designing, redesigning or visually critiquing UI in code, Figma or screenshots, including art direction, layout, type, color, materials and motion. Skip exact transfers, specified styling, mechanical variants, behavior or docs alone.
---

# Design interfaces in code and Figma

Read [workflow and authority](../../references/shared/workflow-and-authority.md) once. Own visual decisions across code and Figma. Deliver only requested surfaces and alternatives.

## Scope

- **Create or redesign.** Identify audience, task, representative content, target sizes, brand and constraints. Check the project design index, nearest render, component family and semantic tokens.
- **Redesign or refine.** Before exploring changes, use [refinement](../../references/frontend/design/refinement.md) to identify what gives the original its character and what needs fixing.
- **Fill a gap.** Solve only the missing state, crop or layout in the established language. Leave exact transfers and mechanical adaptations to delivery workflows.
- **Critique.** Use [critique](../../references/frontend/design/critique.md) read-only. A screenshot suffices for visible issues. Advice and concepts require no integration or canvas writes.

## Choose guidance

For original concepts and substantial redesigns, even of one component, use [art direction](../../references/frontend/design/art-direction.md) and [composition](../../references/frontend/design/composition.md). Given only a functional brief, derive visual direction from the interaction before choosing components. Use applicable rows at every scope, including nested controls and badges.

| Decision | Reference |
| --- | --- |
| Interpret a style request | [Refinement](../../references/frontend/design/refinement.md) |
| Task patterns, density, repetition, responsive order | [Composition](../../references/frontend/design/composition.md) |
| Type, compact values, localization | [Typography](../../references/frontend/design/typography.md) |
| Palette, themes, contrast, all ratings and accent badges | [Color](../../references/frontend/design/color.md) |
| Cards, overlays, depth, imagery and crops | [Materials](../../references/frontend/design/materials.md) and [color](../../references/frontend/design/color.md) |
| All UI icons and controls, Lucide, proportions and states | [Visual details](../../references/frontend/design/visual-details.md) |
| Feedback, continuity, timing and reduced motion | [Motion](../../references/frontend/design/motion.md) |

Choose among compatible components, styles and variables using rendered evidence. Keep incidental treatments local. For missing Figma roles follow [figma-build](../figma-build/SKILL.md#choose-the-scope-before-writing).

## Deliver and review

Use the framework and stylesheet workflows for code and the selected Figma integration for editable construction. Reuse existing previews and checks. When both surfaces are requested, compare equivalent states against the approved source and platform constraints.

Apply [critique](../../references/frontend/design/critique.md) to each result. Recheck the defining relationships identified before editing. Within scope, restore stronger original choices when gains fail. Report concrete outcomes and evidence limits.
