# Color and contrast

Start from the project's semantic roles. Identify the closest existing component and its foreground, surface and boundary tokens. Check their aliases, pairings and relevant modes. Keep brand expression distinct from status and interaction.

## Tune the palette

- Derive a neutral temperature from the product or imagery. Establish the lightness order of surfaces, supporting text and primary text. Inspect a grayscale view to check hierarchy independently of hue.
- Distribute chroma by purpose. Concentrate high-chroma color where attention matters. Let imagery lead when a saturated interface would compete with it. For categorical data, add direct labels or shapes and check adjacent series.
- For each accent, test its foreground, solid fill, subtle fill and interaction states together. Matching hex values alone do not establish equivalent meaning. Preserve shared aliases and values outside authorized system changes.

## Rating and accent badges

Use an opaque solid semantic accent across the badge. Keep both value and unfilled Lucide stroke (including rating stars) on the same white foreground token. Verify each supported mode. If contrast fails, select a deeper compatible background. If no pair works, report the missing role, failing mode and tested alternatives. Propose the smallest semantic pair and leave unauthorized system changes pending. Never silently recolor the star or substitute an unrelated token. Scope this treatment to ratings and color-coded badges.

## Check actual pairs

Test an overlay twice. First compare each glyph, numeral and label with its own immediate backing. Then follow the backing's outline against the content behind it. A legible glyph can sit on a shape that disappears into the image.

Compare compatible pairs on the same content. Eliminate those that fail legibility in required states. Choose the pair that best preserves hierarchy and family resemblance. For transparency, evaluate composited colors. If no pair works, try a change in placement or an existing surface treatment before proposing a missing role. Where the foreground is open, let the evidence determine whether it should be lighter or darker.

For web AA, check normal text at 4.5:1 and qualifying large text at 3:1. Essential non-text boundaries, graphics and state cues generally need 3:1 against adjacent colors. Apply the relevant WCAG definitions and exceptions. Measure the rendered pair including overlays and the least favorable area behind text. A screenshot alone can flag risk but rarely proves every state. Give selection, error and status a cue beyond color.

See [Atlassian color roles](https://atlassian.design/foundations/color/) and [WCAG 2.2](https://www.w3.org/TR/WCAG22/#contrast-minimum).
