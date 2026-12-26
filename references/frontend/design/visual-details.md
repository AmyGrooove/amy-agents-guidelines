# Visual details and states

Inspect a representative control next to its neighbors at actual size. Correct the shared primitive when the problem recurs across authorized consumers. Keep one-off optical adjustments local.

## Choose icons

Use **Lucide outlines for every UI icon** in the requested design or redesign, including existing glyphs in nested controls, badges, swaps and active states. Inventory the icons before building and verify each variant at handoff. Preserve brand marks, illustrations and explicitly required exact reproductions. Keep changes within scope and preserve shared definitions.

- Use the official glyph for the meaning. Reuse a matching Lucide instance or wrapper. In Figma use the Lucide plugin when available or import the official SVG. In code use the project's Lucide integration. Never approximate a missing glyph by drawing it or silently substitute another family.
- Start from **24 × 24 px, 2 px stroke, no fill, round caps and joins, non-scaling stroke off**. Preserve viewBox and paths. Inherit the semantic foreground through a Figma variable or `currentColor`. Scale glyph and [stroke](https://lucide.dev/guide/lucide/basics/stroke-width) proportionally to role. A standalone action may need a much larger symbol than an inline aid. Verify visible ink after scaling or swapping.
- Keep icons unfilled when selected. Indicate state through a surrounding surface, an alternate outline or a visible label. Verify the actual rendered paths, stroke and state cue. An empty viewBox margin is part of the icon.

## Align by eye and by geometry

- Compare label, glyph and gap as a unit against usable space and adjacent actions. When resizing, reassess type, optical insets and radius relative to the shorter side. Watch for tiny content adrift in a larger shell. Center visible ink within a stable target. A play triangle may need an optical offset.
- Judge the surface against its surroundings separately from content contrast. Does the shape still signal the intended action and carry its share of emphasis? Enlarge the hit area independently where needed. For web AA check [24 × 24 CSS px targets and exceptions](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), including spacing.
- For icon and value pairs, balance the visible ink, gap and outer insets as one unit. Compare the silhouette and internal spacing with adjacent controls. Check narrow and wide digits, including decimals. Keep the hit area independent of glyph size.
- Prefer soft, continuous contours throughout the UI. Use the project radius scale for surfaces and controls. Round exposed tips, inside cuts and transitions in custom shapes too. Inspect the silhouette for residual points and abrupt joins. Preserve recognizable shapes, flush seams and original Lucide paths. For parallel inset contours start with the outer radius minus the inset, bounded at zero.

Compare outlines at native resolution and at the expected browsing scale. Check curves, diagonals and corners for broken edges. Distinguish viewer resampling from defects in a 1× render. Check alignment, stroke placement and local contrast before comparing available stroke weights or a tonal boundary. Use the least conspicuous treatment that stays legible.

## Exercise changes

List the states reachable for this interaction. Check combinations such as focus plus validation or selection plus hover. Reserve space for changing values and loading feedback where movement would displace a frequent action. Make focus visible and keep it clear of sticky elements. Keep touch actions usable without hover.

Distinguish first use, no matches, partial data, offline and failure by the next useful action. Preserve input and position on retry. Show pending changes and their reversal on failure where supported. Place feedback near its cause. Compare default, long-label, icon-hidden and error versions in the tightest container for gaps and shifts.

See [Carbon icon guidance](https://www.carbondesignsystem.com/building-blocks/foundations/icons/guidelines) and [WCAG focus visibility](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum).
