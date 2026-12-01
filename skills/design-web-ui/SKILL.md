---
name: design-web-ui
description: Use when a web page or component needs original visual design, a redesign, or visual critique. Covers composition, hierarchy, typography, spacing, and responsive presentation. Skip behavior-only changes and mechanical application of specified styles.
---

# Design Web UI

## Context and Scope

Read [workflow and authority](../../references/shared/workflow-and-authority.md). Use this skill for visual decisions. For implementation, apply the owning skill such as [React component](../develop-react-component/SKILL.md) for JSX and owned styles or [shared SCSS](../author-scss/SKILL.md) for shared style resources. Match the deliverable to the request. A visual critique identifies fixes without editing source. An implementation request carries the design through to working UI.

Start with representative content, the primary user task, and the surface where the work will appear. Inspect the supplied design or nearest relevant screen, available primitives and tokens, and the actual container. For a component, judge it next to its neighbors and with its longest plausible content. For a redesign, view the current render when available and identify the biggest composition problem before editing. Treat supplied references and project design contracts as constraints.

## Choose the Composition

- Decide what users should notice first, what they need next, and what can recede. Give the primary content or action the strongest visual weight in its region. Reduce competing weight before enlarging the primary element.
- Lay out real content before styling individual boxes. Give the main task the width it needs. Keep useful alignment edges and a readable text measure. Use denser layouts where users compare many items and more space where they read, decide, or discover.
- For product screens, build around the working area. Put related controls next to the content they affect. Use rows, sections, and shared surfaces when items are meant to be scanned together. For marketing pages, let the message, product image, or demonstration set the first screen's composition and carry a consistent rhythm through later sections.
- When the direction is genuinely open, sketch alternative arrangements with the same content. Compare focal point, proportions, density, and narrow-screen reading order. Choose the arrangement that best serves the task and brand. Use a lightweight wireframe or visual reference when it helps resolve a material choice.

## Give the Interface a Visual System

- Use more separation between groups than within them. Set gutters and insets from a consistent scale. Align related text by baseline and align repeated actions and values across rows. Place labels close to what they describe.
- Give each text role a consistent size, weight, line height, and contrast. Use weight and tone to distinguish nearby levels without inflating the type scale. Keep secondary text legible. Check wraps with actual copy.
- Reuse project tokens and primitives where they fit. Define only the missing visual roles and keep related controls consistent in dimensions, radii, and state treatment. Use spacing, a divider, or a surface change to establish boundaries. Add depth where it conveys a meaningful layer.
- Put character into a deliberate choice of composition, typography, imagery, or color. Every image should explain, demonstrate, or set a relevant tone. Use cards for independently meaningful units and badges for information users need to notice. Remove borders, wrappers, filler copy, and effects that compete with the content.
- Recompose for narrow screens. Keep the primary content and actions in a sensible reading order. Reconsider column spans, table behavior, text wraps, and image crops. Preserve readable text and usable controls. Account for relevant empty, loading, error, and focus states without destabilizing the layout.

## Critique the Render

Inspect the rendered page or component in context at relevant wide and narrow sizes when a preview is available. Scan the whole surface for the first point of attention and the reading order. Inspect local alignment, wraps, contrast, controls, and the densest relevant content or state. Compare with the supplied reference when applicable.

Use the symptom to locate the cause. Equal emphasis across unrelated sections points to hierarchy. Labels that could belong to either field point to grouping. Repeated heavy outlines point to redundant surfaces. A scattered wide view or cramped narrow view points to column proportions and reading order.

State each material issue as a location, an observed problem, and a concrete correction. In implementation work, fix the highest-impact in-scope issues and inspect the new render. If preview is unavailable, state the visual verification limit.

## Sources

- [Refactoring UI Skill](https://github.com/s0xDk/refactoring-ui-skill) and [Codex Interface Design](https://github.com/BenjaminWaye/codex-interface-design) for hierarchy, proportions, and product UI.
- [Anthropic Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design), [Taste Skill](https://github.com/Leonxlnx/taste-skill), and [UI Design Handbook](https://github.com/Spikesix/32-ui-design-styles) for visual direction and composition.
- [Impeccable](https://github.com/pbakaus/impeccable) and [OpenAI Frontend App Builder](https://github.com/openai/plugins/tree/main/plugins/build-web-apps/skills/frontend-app-builder) for critique and rendered verification.
- [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) for the selection of visual roles and scales.
