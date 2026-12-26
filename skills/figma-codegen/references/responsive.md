# Reconstruct responsive behavior

Identify matching tasks, content and state before comparing widths. A mobile menu and its closed counterpart share a viewport. Two alternative concepts can also have the same size. Use frame names, content, overlays, triggers and `get_reactions` to tell them apart. Confirm the target when the selected designs imply incompatible product behavior.

Use `search_nodes` to find relevant sibling frames and `get_design_context` on each confirmed breakpoint. Read the actual dimensions, text metrics, crop, spacing and visibility. Compare the order of information and available actions before adjusting numbers. Do not shrink every desktop value by a ratio.

Use the project's responsive system. Let the parent constrain the layout, keep text fluid and bound deliberate fixed dimensions to the available space. Use flexible rows or grids with a content-driven threshold. A row needing 1180 px plus gutters cannot switch on at a 1024 px viewport. Check the real container including any sidebar. For a single supplied frame, use the project's behavior and state what was inferred.

Preserve a single semantic order and control state across sizes. Use an alternate navigation structure when the interaction model changes. Connect an overlay to its trigger, respect its measured width and dismissal behavior, and handle focus and scrolling through the project's primitives.

Check computed body margins, existing resets and box sizing before investigating full-width discrepancies. Correct the owning layout and keep unrelated global styles intact.
