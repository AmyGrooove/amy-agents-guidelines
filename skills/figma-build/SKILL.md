---
name: figma-build
description: Use when assembling screens, editing variants, binding or initializing Figma Variables or prototyping via connected Figwright. Skip advice alone, cloud-only work and Figma-to-code.
---

# Build in Figma

Start with [Figwright context](../figwright-context/SKILL.md). Work only in the requested area. Preserve existing content, overrides, prototype links and library IDs. Editing an instance does not authorize changing all its siblings or publishing the library.

For page assembly with existing instances read only [screen organization](references/component-workflow.md#organize-screens-for-comparison) from the component guide. Load variant authoring only for component work.

## Choose the scope before writing

- **Page assembly.** Compose existing patterns, variants and styles with instances and nested Auto Layout. Preserve inherited bindings. A screen request alone authorizes no new mains, changes to shared definitions, variables, collections or modes, or publication.
- **Missing role.** Check live definitions, aliases, relevant modes and library sources. Prefer an equivalent existing combination. Avoid a new token for a one-off difference, a near-duplicate or a value already represented by a style. Never substitute an unrelated same-value token or silently bypass a governed role with a literal. For a genuine gap propose the smallest change with its role, intended consumers, existing alternatives and reason they fail. Wait for authorization only on that change and continue independent work.
- **Variable setup.** If the file lacks a variable system and the work needs one, offer [initialization](references/author-design-system.md#initialize-variables-if-absent) once. Run it only on request. A proposal or audit stays read-only. For authorized edits, apply only the requested changes without asking again. For definitions alone, verify by reading them back, update affected design notes and stop before canvas work.

## Establish the source

Translate the chosen direction into editable structures. Use [design-web-ui](../design-web-ui/SKILL.md) only for open visual decisions.

For faithful transfer, inspect the supplied source, rendered states, fonts, assets, theme and breakpoints. Map equivalent file components and styles, resolve missing values from actual code, and preserve specified details. A token with the wrong meaning or theme behavior is a mismatch.

## Build for the next editor

1. For components, decide [what to extract](references/component-workflow.md#decide-what-varies) before making variants. Use [property operations](references/author-design-system.md#components--variant-sets) as needed. For pages, use [assembly](references/assemble-screens.md) and [screen organization](references/component-workflow.md#organize-screens-for-comparison). Prove one representative instance before repeating it.
2. Use the relevant sections of [write rules](references/write-rules.md) for layout, type, color profiles, effects, library imports and supported drawing tools. Apply semantic variables and styles, including mode-dependent bindings. Verify the actual font face and glyph coverage.
3. Keep text editable and preserve artwork. Preserve exact source glyphs. For new or redesigned UI check the [Lucide profile](../../references/frontend/design/visual-details.md#choose-icons), including nested instances after overrides. Bind Lucide color to strokes, leaving fills empty. Follow [shared gradients](references/author-design-system.md#shared-gradients) for layered paints. Batch a coherent reversible subtree at a time using earlier operation IDs (`$0`, `$1`). Read the result before building on it. If interrupted, inspect existing nodes before retrying.
4. For requested prototype behavior, read `get_reactions` before `set_reactions`, which replaces the list. Preserve unrelated reactions. Connect variants with `CHANGE_TO` and screens with navigation or overlay actions as appropriate. Verify targets, dismissal and return paths. For source or requested timeline animation use [Motion](references/motion.md) when supported. Static states alone do not prove interaction.
5. For handoff notes, merge with `get_annotations` before `set_annotations`. Put implementation detail there only when useful to the requested handoff. Keep instructions off the rendered UI.

## Verify the result

Run `amy_figma_check` with `nodeId` on the first instance and finished set. Inspect a 1× render via `screenshot: true` or current export. Fall back to `get_node` and `get_screenshot`. Bounds cover visible, unrotated Auto Layout flow children only. Visually check flags, absolute elements, truncation, curves and contrast even on a clean pass. For open visual decisions use [visual review](../../references/frontend/design/critique.md).

Check instance links, unique variant tuples, bound paints and scalars, style IDs and inherited modes. Compare each delivered size against the reference or direction. Correct in-scope discrepancies and recheck affected instances. Report unresolved gaps and any binding that could not be verified.

Maintain affected existing design entries through [document-agent-context](../document-agent-context/SKILL.md) after verifying changes. Return a short map of the delivered page, frames and editable controls, with node links when available. Distinguish observed interactions from structure or screenshots.
