# Assets & icons: export what grounding can't carry

Loaded by **figma-codegen**. Geometry + text grounding has **no pixels**: logos, photos, and
icons otherwise come out as grey blocks — the single biggest fidelity gap on real-world files (often
half the visible surface). For each visual-only leaf, export the node instead of placeholdering or
hand-typesetting it. This is the one place you go to the image — not to guess layout, but to fetch a
pixel asset grounding can't encode.

## What to export, and how

- A node with an **`IMAGE` fill** (a photo / product-shot rectangle) → **`save_image_fills`**. It
  writes the **original** uploaded asset (no clip, crop, scale, gradient, or mask baked in) and reports
  each fill's `scaleMode` + intrinsic size, so you reproduce the display in CSS (`FILL`→`object-fit:
  cover`, `FIT`→`contain`, `CROP`→ the fill's `cssTransform`, see grounding.md "Image crop") instead
  of shipping a pre-scaled, pre-clipped render. It dedupes a reused
  asset to one file (named by hash) and handles a node carrying several image fills. Reach for
  `save_screenshots` / `get_screenshot` `PNG` at **`scale: 2`** (the tool defaults to 1, which
  rasterizes at display size and ships blurry on dense screens) **only** when you specifically need
  the **composited** look — a mask, a gradient overlay you can't reproduce in CSS, or Figma image
  adjustments (exposure / contrast / tint tuned on the fill itself; the original bytes don't carry
  them, so a colour-graded photo shipped from the original looks wrong). Grounding flags that last
  case for you: an `IMAGE` fill with **`filtersApplied: true`** has in-fill adjustments the original
  can't reproduce → export the composited render instead of `save_image_fills`.
- A **`VECTOR`** / boolean-op, or an **icon instance** (e.g. `mainComponent.name` under `Icons/…`, a
  small square instance) → **`icon_map` first, `get_screenshot` `SVG` only as the fallback** (below).
- Reuse an exact project logo or export the design asset. Keep the approved artwork intact.
- An asset **inside 3D content** (a node with `cssTransform3d`, or under one) must come from a flat
  source the CSS then turns — an export bakes the 3D in. See grounding.md "3D transforms".
- Because `save_image_fills` reads the source bytes, a **clipped / off-canvas** node still yields its
  full asset — the empty/recovered dance below only applies to the screenshot fallback. A **`path:
  null`** (or `images: []`) means the fill's image couldn't be resolved / the node has no image fill;
  don't invent a file, fall back to a screenshot or skip.
- An **`empty: true` export rendered nothing** (node hidden / fully clipped / off-canvas — e.g. a
  marquee's off-screen edge logos) — a **screenshot-fallback** concern only. Don't ship the blank
  file: if grounding shows the instance has art, re-export its `mainComponent`; if it's genuinely
  empty, skip it.

## Icons: reuse before re-export (`icon_map`)

For exact transfers preserve the source family and artwork. For new or redesigned UI use the [Lucide profile](../../../references/frontend/design/visual-details.md#choose-icons).

Check every `icon_map` candidate, even `high`, against the required glyph, family, paths, viewBox, stroke or fill, and state. Reuse a verified `filePath` via `profile.svg.importHint` and project aliases. Otherwise use a matching library glyph. If none matches, export the exact source SVG for faithful transfer or use the official Lucide SVG for new UI.

## Importing svg per `profile.svg`

Returned on `component_map` / `token_map` / `icon_map`. Save under the project's asset dir
(`src/assets`, `public/…`) and wire the real file in.

- **`mode: 'component'`** — a loader (svgr / vite-svg-loader / …) is set up; `profile.svg.importHint`
  gives the **exact** import form, which differs by loader (`?react` vs `?component` vs
  `{ ReactComponent }`). Import once and render `<Icon/>`, **reusing the same import across every
  occurrence** (dedupe: one file, one import, many uses).
- **`mode: 'url'`** — no loader; `import url from './icon.svg'` + `<img src>`, or inline the svg when
  you need `currentColor` / CSS control. **Never emit `<Icon/>` in url mode** — that import won't run.

## Colouring a single-colour icon at the usage site

Verify `colorContract` and `recolor` against the actual SVG. For Lucide keep `fill="none"` and `stroke="currentColor"`. Map the Figma stroke through `token_map` and apply the semantic CSS `color` at the call site. Filled monochrome artwork can use `fill="currentColor"`. Inline the SVG or use a component for inheritance. An `<img>` cannot inherit the parent color. Preserve fixed and multicolor artwork.
