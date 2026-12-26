# Editable systems and screen families

## Decide what varies

Inspect nested parts before cloning variants. Match instances by behavior and name. When component creation is authorized, build a missing reusable local main once. Shared library changes need explicit permission.

Verify that consumers can still edit the intended fields, swap content and toggle optional parts after nesting. Test changes across parent variants. If the available API loses an essential override, preserve editability and report the limitation. For visual experiments respect any limits on extraction or restructuring.

| Difference | Representation | Check |
| --- | --- | --- |
| Label, value, helper copy | TEXT bound to `characters` | Editing the instance changes the intended layer |
| Optional leading or trailing item | BOOLEAN bound to `visible` | Hiding it collapses the gap |
| Replaceable icon or media component | Nested instance and INSTANCE_SWAP bound to `mainComponent` | Swap preserves alignment and sizing |
| Size, hierarchy, state or structural choice | VARIANT axis for supported combinations | Switching preserves unrelated overrides |
| Light/dark, density or another shared value scale | Semantic variables with appropriate modes | Same instance inherits the new values |
| Arbitrary child content | Existing slot when supported, otherwise nested swappable content or composition in a frame | No detached copy |
| Screen concept, viewport or flow step | Named sibling frames built from shared instances | Purpose and order are visible at canvas zoom |

Use the live tool schema. Figwright 0.8.1 cannot set SLOT properties through `set_instance_properties`. Avoid claiming a slot or exposed nested control exists without verifying it.

## Make variants useful

- Inspect nested APIs. Try supported swaps or overrides. If blocked, preserve the instance and report the gap unless replacement is authorized.
- Begin with the most common configuration. Use the same axis names across members and a unique tuple for each. Keep corresponding child names, hierarchy, types and bindings stable. Clone the base before making local changes. Preserve existing published axes and values.
- Separate independent concerns. A button can use `Emphasis=Primary, State=Default` with an editable label and optional swappable leading icon. An input may need focus and validation at the same time. Avoid a single state axis that makes legal combinations impossible. Keep independent subcomponent states nested where that reduces duplication. Include every requested combination and omit impossible permutations.
- Create members, name them, combine, then declare and bind shared properties on the set to each relevant child using [authoring](author-design-system.md). Lay out the intended default first at top left. Arrange comparable states along one axis and sizes along the other. Inspect the resulting default and property names. Instantiate a member component by ID, never the set itself.
- Test long localized text, wider values and optional items on a new instance. Hide one item, switch layouts and return. Check properties, icon insets and collapsed gaps. Restore the intended state. If overrides reset, repair only an authorized main. Otherwise report the mismatch.

## Organize screens for comparison

Follow the file's page and naming conventions. In a new large file group foundations, reusable components and flows by responsibility. For a small feature, named sections on the relevant page are enough. Keep mains outside production frames. Place new sections in free canvas space. Use `get_pages` and `get_viewport` before adding a page or section. Make new pages only for distinct requested areas, explicit page alternatives or a clear file convention. Never clear or reorganize unrelated work.

Keep the same content across alternatives. Label frames by task, layout and state, for example `Search / Compact / No matches`. Align alternate directions or viewport sizes in columns, flow steps or states in rows. For an empty result preserve the query, give a specific recovery action and keep navigation stable. Show the states that change decisions. A long list of cosmetic variants can obscure the actual flow.

Use nested Auto Layout. Start with a bounded screen width, a flexible content column, wrapping text with content-driven height and controls sized to their labels. Avoid a parent hugging a dimension driven only by fill children. Use wrap, grid or a deliberate composition change at the width where content collides. Reserve overlays for real overlap. Check the narrowest size, an intermediate width and long content where applicable. When mobile changes navigation or reading order, compose a separate frame with shared instances. A static pair of frames does not establish a working breakpoint.

## References

[Figma variants](https://help.figma.com/hc/en-us/articles/360056440594-Create-and-use-variants), [properties](https://help.figma.com/hc/en-us/articles/5579474826519-Explore-component-properties), [slots](https://help.figma.com/hc/en-us/articles/38231200344599-Create-and-use-slots-to-build-flexible-components-in-Figma-Design), [Auto Layout](https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma), [Figma MCP workflows](https://github.com/figma/mcp-server-guide/tree/main/skills), [designer discussion of overrides](https://www.reddit.com/r/FigmaDesign/comments/1viq759/).
