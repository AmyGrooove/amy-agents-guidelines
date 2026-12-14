---
name: design-web-ui
description: Use when a web page or component needs original visual design, a redesign, or visual critique. Covers composition, hierarchy, typography, spacing, and responsive presentation. Skip behavior-only changes and mechanical application of specified styles.
---

# Design Web UI

## Context and Scope

Read [workflow and authority](../../references/shared/workflow-and-authority.md). Use this skill for visual decisions. For implementation, apply the owning skill such as [React component](../develop-react-component-and-private-hooks/SKILL.md) for JSX and owned styles or [shared SCSS](../author-scss/SKILL.md) for shared style resources. Match the deliverable to the request. A visual critique identifies fixes without editing source. An implementation request carries the design through to working UI.

Start with the audience, primary task, and representative content. Inspect the supplied design or nearest relevant screen, available primitives and tokens, and the actual container. Judge components next to their neighbors. For a redesign, inspect the current render when available and identify the highest-impact problem before editing. Follow supplied references and project design contracts.

When a separate workflow such as Frontend App Builder already covers the concept or rendered verification, use the same design brief, concept, and verification pass. Apply the criteria below to that work and reuse the owning implementation skill for code changes. Keep any concept generation and preview within the user's requested scope.

## Choose the Composition

- Lay out representative content before styling its containers. Decide what users should notice first, what they need next, and what can recede. Give the main task the width it needs and reduce competing visual weight before enlarging the focal point.
- For product screens, compose around the working area. Keep controls near what they affect. Use aligned rows or a shared surface for items users scan and compare. Use cards when items need independent grouping. For marketing pages, establish the offer and the next step early. Let the message, product image, or demonstration lead, and vary later sections according to what each needs to communicate.
- In a queue, table, or working list, start by highlighting the priority item and its action in place. Give it a separate summary when that materially improves access. Check what that summary pushes out of the first viewport on the narrow layout and keep repeated actions only where they save a step.
- For a new surface or substantial redesign, choose one distinctive move grounded in the content, audience, or brand. It can be a comparison layout, typography, or imagery specific to the subject. When two arrangements serve the brief differently, compare them with the same content by focal point, proportions, density, and narrow-screen reading order.
- Remove template elements that serve no purpose, such as a hero label repeating the headline, badges with no information, or identical card grids for unrelated sections. When a screen feels generic, revisit the content and layout before adding effects. Keep copy specific and support claims with material provided by the project or brief.

## Give the Interface a Visual System

- Reuse project tokens and primitives where they fit. Define missing visual roles as needed. Keep gutters, insets, control dimensions, and states consistent. Use more space between groups than within them, keep labels close to what they describe, and align values that users compare. Add dividers or depth where they clarify boundaries or layers.
- Use size, weight, line height, and contrast to make the reading order clear. Set a readable line length and check the actual copy. Give accent colors clear roles and pair state colors with a text, icon, or shape cue. Give imagery a purpose and keep its subject visible after responsive cropping. Use motion for feedback or orientation, with a reduced-motion treatment where applicable.
- Recompose around the task as available space changes. Check where columns, dense data, text, and controls stop fitting. Preserve meaningful reading order and access to primary actions.

## Design Component States

Before styling a new or substantially changed interactive component, identify its reachable states and the next action each state needs. Use neighboring controls and project tokens to match density, labels, and emphasis. Plan how the content, feedback, and actions will fit in each relevant state, including in the narrowest supported container.

Keep the surroundings and frequently used controls stable when the state changes. Give pending work, an empty result, and a failure distinct treatments when the user needs a different next step. Put recoverable feedback by the affected control and make the recovery action visible.

## Critique the Render

Use the project preview or an existing authorized run command when practical. Inspect the whole surface for the focal point and reading order, then inspect alignment, wraps, contrast, and controls. Compare against a supplied reference at comparable dimensions where practical.

Check wide and narrow layouts in the real container and around affected layout transitions. Compare ordinary content with a realistic combination that stresses the component, such as a long translated label and an error in a narrow sidebar. Check for clipping, overflow, and displaced actions. For affected interactive UI, use the keyboard to check task order and visible, unobscured focus. Check affected text and control contrast when color or its background changes.

Lead with the issues that block or slow the primary task. State the affected area, observed condition, user impact, and concrete correction. In implementation work, fix material in-scope issues and recheck the rendered result. Report what was verified and any material limits of static review or unavailable preview.

## Sources

- [Refactoring UI Skill](https://github.com/s0xDk/refactoring-ui-skill) and [Codex Interface Design](https://github.com/BenjaminWaye/codex-interface-design) for hierarchy, proportions, and product UI.
- [Anthropic Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design), [Taste Skill](https://github.com/Leonxlnx/taste-skill), and [UI Design Handbook](https://github.com/Spikesix/32-ui-design-styles) for visual direction and composition.
- [Impeccable](https://github.com/pbakaus/impeccable) and [OpenAI Frontend App Builder](https://github.com/openai/plugins/tree/main/plugins/build-web-apps/skills/frontend-app-builder) for critique and rendered verification.
- [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) for the selection of visual roles and scales.
- [Better Layout](https://github.com/jakubkrehel/skills/tree/main/skills/better-layout), [UI Verification](https://github.com/mblode/agent-skills/blob/main/skills/ui-verification/SKILL.md), and [Vercel Web Design Guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines) for responsive stress cases and interaction checks.
