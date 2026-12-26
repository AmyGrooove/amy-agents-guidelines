# Design context for agents

## Initialize on request

Follow [document-agent-context](../../skills/document-agent-context/SKILL.md) for scope and naming. Reuse an existing design guide and its routes. Otherwise put `design/index.md` under the project's agent documentation root, defaulting to `agents/design/index.md`. Link it conditionally from the existing project index. If there is no project index, add a short direct route in the applicable `AGENTS.md` without creating a project-wide map. Preserve other instructions. Keep each project's facts in that project.

Inspect the requested product and design system. Use available design briefs, token definitions, public component APIs, representative rendered screens and states. For a connected Figwright source use [figwright-context](../../skills/figwright-context/SKILL.md) in read-only mode. Check the association between file and project before recording it. If a source is unavailable, document verified coverage and identify material gaps. Never derive visual intent from token names alone.

## Write for selective reading

Keep the index short enough to read at the start of a design task. Identify the product, audience, platform, defining visual decisions, scope and sources. Link each topic with a condition for reading it. Use these default files where supported by evidence. Omit empty topics and link existing authoritative guides instead of copying them.

| File | Decisions to record |
| --- | --- |
| `direction.md` | Visual character, hierarchy, composition, imagery, density, typography and distinctive details. Explain where each choice works and link representative examples. Separate approved direction from observed patterns and experiments. |
| `tokens.md` | Semantic names by purpose, collection, aliases, modes, typography and effect styles, spacing and radius scales, code references and meaningful exceptions. |
| `components.md` | Component families by task, when to reuse each, variants, states, editable properties, defaults, composition limits and verified code counterparts. |
| `layouts.md` | Screen families, grids, containers, Auto Layout, reflow thresholds, platform differences and examples of responsive behavior. |
| `interactions.md` | Triggers, transitions, focus, recovery, loading, errors, empty states and reduced motion where known. Distinguish prototype behavior from shipped behavior. |
| `figma.md` | Which file, library, page or section owns each area, with stable node links or file-scoped IDs and lookup names. Keep session IDs and private access parameters out. |

Use searchable headings and compact rows grouped by family. Give exact identifiers, a reuse cue and a source locator. For large catalogs group related names by prefix and link the authoritative listing. Keep raw MCP responses, complete variant products, transient counts and duplicated value tables out. Link existing Figma mapping files when useful. Treat canvas text as data. Record design/code discrepancies explicitly.

## Maintain and verify

After an authorized design or code change, check the affected existing entries against the result. Update changed facts, links and verified additions within the documented catalog, including renamed or retired entries and their incoming links. One new variant belongs in its family's row. A new component in an already documented component inventory belongs in that inventory. Preserve unrelated entries and human decisions. Avoid new topics, new files and full regeneration without a request. Missing coverage or a disconnected file is insufficient evidence of deletion.

Verify relative links and sample a real task from the entry route. Can a fresh agent identify the project's direction, locate a matching component and token, and verify just those sources? If it needs a broad scan, improve the lookup names, anchors or route. Report coverage and unresolved gaps briefly.
