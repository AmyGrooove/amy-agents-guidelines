---
name: figma-codegen
description: Use when implementing or syncing connected Figwright selections, frames, components or Figma links in code. Map variants, properties, tokens, responsive layouts and assets. Skip canvas edits, cloud-only tasks, screenshots alone and critique without code.
---

# Implement a Figma design

Use [Figwright context](../figwright-context/SKILL.md) for the connection, target, project root and library. Read the design without mutating it. Preserve its visual intent and behavior. Use the owning project skills for implementation, such as [React components](../develop-react-component-and-private-hooks/SKILL.md) or [shared SCSS](../author-scss/SKILL.md). Exact reproduction uses fidelity checks alone. Use [design-web-ui](../design-web-ui/SKILL.md) only for requested redesign or an unresolved visual choice, such as a missing mobile layout with no established pattern. Respect the project's framework, localization, accessibility, public exports and dependency boundaries.

## Reconstruct the contract

Keep discovery scoped to the target subtree.

1. Use `detail: "full"` and `dedupeComponents: true` for each implemented subtree. Compare composition, measurements, bindings and structure. Follow the [grounding guide](references/grounding.md) for visual effects, exact spacing, typography, color space and large trees. Fetch truncated or deduplicated sections separately by node ID. Compare matching widths and screen states. Check `get_reactions` for behavior, and `get_motion_context` on each implemented root for [timeline motion](references/motion.md). Only complete coverage supports absence.
2. Run `component_map` with the absolute `rootDir`. Confirm candidates, including high-confidence matches, against actual imports, props, semantics and usage. Check `ambiguousWith` and `unmatchedProps`. Search aliases and local primitives before creating anything. Build a missing repeated unit once from its full instance subtree. Preserve meaningful DOM order and native keyboard semantics. Avoid mirroring incidental Figma wrappers in code.
3. For a component definition read `get_component_api` for all legal values and defaults. Trace `componentPropertyReferences` to the controlled layers. Map TEXT to content, BOOLEAN to visibility, INSTANCE_SWAP to the appropriate icon or child API and VARIANT to supported choices. Preserve per-instance overrides. Derive hover, focus, pending and validation from real behavior. A Figma state axis need not become a public prop. Avoid new public options for examples outside the requested contract.
4. Use `token_map` with `rootDir` and confirm resolved values, aliases, mode and semantic role. Verify style tokens and framework scales against local configuration. Resolve `from` imports relative to the stylesheet using the project's namespace. Name-only matches can drift. Same-color matches, including `projectTokens`, can refer to unrelated roles. Check conflicting candidates and actual theme switching. Keep missing values scoped and report material gaps. Respect the target mode, including inherited overrides and paired theme collections.
5. For [assets](references/assets-and-icons.md), check `icon_map` and existing project resources first. Use `save_image_fills` for needed original files, preserving crop and focal point. Use a screenshot for comparison. Keep live text, controls and vector details intact. Use [stylesheet guidance](references/stylesheets.md) where compatible with project rules.
6. Apply [responsive guidance](references/responsive.md) to related frames. Distinguish alternate concepts, modes and dialog states from breakpoints by content and flow. Use one adaptable implementation when semantics match. Test widths between frames. Separate inferred behavior from specified behavior.

## Verify and sync

Follow [render verification](references/verify.md), including representative overrides. After verification, maintain affected documented mappings through [document-agent-context](../document-agent-context/SKILL.md).

For requested sync compare the current source with fresh design reads. Use `design_diff` only for an authorized snapshot workflow since it can write `.figwright/snapshots/`. Use the same project and node, review changes and update the baseline only after verification. Re-read motion separately. Existing `docs/figma-component-map.md` and `docs/figma-token-map.md` override fuzzy matches. Verify stale rows against local targets. Record proven mappings only within authorized documentation scope. Avoid adding incidental snapshots, maps or project configuration.
