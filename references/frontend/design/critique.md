# Critique and revision

Use actual renders or supplied evidence. Separate observed failures, risks and taste. Rank blocked tasks first, then misleading hierarchy, then finish. Avoid unsupported scores.

## Inspect at three scales

1. **Overview.** Identify purpose, first fixation and next action. Check for competing accents and framing that obscures the subject. Hide the logo and remove brand color. Which proportions or groupings express the intended character? If a new design feels interchangeable with an unrelated task, revise the composition around the main interaction and recheck at thumbnail size. Keep conventions that aid recognition.
2. **Actual size.** Trace content to action. Check type, baselines, spacing, crop, contours, contrast and focus. Does a mark read as foreground, a hole or background? Inspect [control proportions and states](visual-details.md#align-by-eye-and-by-geometry). For text over media check [crop extremes](materials.md#art-direct-the-asset).
3. **Under pressure.** Check narrow, intermediate and wide containers, long content and relevant theme, state and input combinations. Inspect the element inside its component, repeated group and full screen. Can users still distinguish peers and recover from errors?

## Detect regressions

Compare before and after at equal scale, viewport, content, artwork, theme and state. Isolate crop changes. Give layout no credit for better copy or imagery. Check what draws attention first, which actions stand out and what remains visible. Name the gain and any loss. Swap content on both sides to challenge the gain. If evidence differs, qualify the comparison.

- **Code.** Inspect the running view when available. Check font loading, scrolling, keyboard order, focus, transitions and icon semantics in the accessibility tree. For web AA check [text at 200%](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html) and [reflow at 320 CSS px](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) where applicable. Check forced colors when relying on paint alone.
- **Figma.** Inspect full frames, details, responsive siblings and instances. Check resizing, overrides and variants within authorized edits. Only a working prototype supports modeled behavior claims.
- **Screenshot or concept.** Limit findings to visible or specified facts. Leave behavior, bindings and unseen sizes unverified.

Report location, evidence, impact and remedy in reviews. Within authorized edits, restore defining relationships weakened by polish or standardization unless the brief requires the change. Correct the highest-impact cause, repeat the comparison and recheck adjacent states. Stop at subjective differences, scope limits or named blockers.

See [Impeccable critique](https://github.com/pbakaus/impeccable/blob/main/plugin/skills/impeccable/reference/critique.md) and [OpenAI Frontend App Builder](https://github.com/openai/plugins/blob/main/plugins/build-web-apps/skills/frontend-app-builder/SKILL.md).
