# Assembling screens & components

Loaded when building a screen, section, or component **from the file's existing design system** — the
common case. Recognise the source UI's pattern, then assemble it from matching components and bound
tokens. Work in small steps and check each; don't emit a huge tree blind. Binding/layout/sizing
mechanics live in `write-rules.md`.

## 1. Container + auto-layout

`create_frame` for the container — pass `autoLayout`, `fills`, `cornerRadius` and `layoutSizing*` in
the same call — or, if you need to change an existing frame, `set_auto_layout` (`HORIZONTAL` / `VERTICAL` / `GRID`) with the
padding / itemSpacing / alignment the source layout implies. Keep related children in flow.
Reserve absolute placement for canvas positioning and intentional overlays with verified constraints.

## 2. Reuse components — don't rebuild internals

Match the source pattern (a card, a list row, a nav, a button) to an existing component from
`scan_components` / `get_local_components`, and **`create_instance`** it:

- `componentId` for a local component, `componentKey` for a published / library one.
- Set its variant / properties on the instance rather than rebuilding the component's internals:
  `get_component_api` (on the component or the instance) returns the full property contract — each
  property's type and its **verbatim key** (VARIANT by bare name, BOOLEAN/TEXT/INSTANCE_SWAP suffixed
  `#id`) — then `set_instance_properties` (`instanceId`, `properties`) sets them with those exact keys,
  e.g. `{ "Size": "Large", "Disabled#1:2": true, "Label#2:0": "Sign in" }`. Unspecified props keep
  their value; an INSTANCE_SWAP value is the target component node id.
- One instance per occurrence, each with its own props — the write-side mirror of codegen wiring
  `instances[].props`.

Compose existing instances in named Auto Layout frames. Follow [component scope](component-workflow.md#decide-what-varies) for missing units. Avoid detached copies, parallel variants or per-instance styling to mimic a missing state.

**Icons.** Reuse a compatible instance or supported swap. Verify glyph, family, geometry and state after overrides. Preserve exact transfers and inherited paints. For Lucide bind the semantic foreground to `strokes` via `bind_variable_to_paint`, keeping fills empty. Use `set_strokes` only if needed. For filled artwork target the actual fill.

**Assets.** Use `import_svg` with original markup for missing standalone vectors and brand marks. Use `import_image` for new photos or `set_image_fill` on an existing layer to preserve its size, corners, effects, constraints and crop. Pass `path` for files on disk.

## 3. Append, then size and fill

Append each child into its auto-layout parent **first**, then `set_layout_props` to fill or hug
(`layoutGrow` / `layoutAlign` — see `write-rules.md`). A child can't fill before it's in a layout.

## 4. Text

`create_text` / `set_text` for content, with the real font (a new TEXT node defaults to Inter, not
the system font) and, for text that wraps, `layoutSizingHorizontal: 'FILL'` or a `width` — see
`write-rules.md`. Bind `characters` to a `STRING` variable when the copy is tokenised.

## 5. Preserve inherited bindings and bind values governed by the system

Colour via `bind_variable_to_paint`, scalars (size / padding / gap / radius) via
`bind_variable_to_node`, shared looks via `apply_style_to_node`. Verify equivalence as described in
[write rules](write-rules.md).

## 6. Verify visually — close the loop

Compare `get_screenshot` of the built node against the agreed design at the same size. Check for
unintended clipping, alignment shifts, font substitution and broken overrides. Correct implementation
differences and re-export the affected frame. Preserve deliberate asymmetry and authored spacing.
For exact transfer, report a problem in the reference separately and preserve its specified appearance.

An `empty: true` export means the node rendered nothing (hidden / off-canvas / no visible content) —
check it's appended, visible, and on the canvas.

**`{ ok: true }` means the call was accepted, not that it took effect.** A plugin older than the
server silently ignores arguments it predates, and a layout can override a position you set. So for
anything that matters — centring, FILL/HUG, absolute placement — confirm in the screenshot, or read the
node back (`get_node`) and compare the property. If a tool result carries a `pluginSkewNotice`, treat
every write in it as unverified and tell the user to update the plugin.

Centring is the classic false-success: check the gaps on both sides are equal in the screenshot, and
if a recipe in `write-rules.md` ("Centering and alignment") could not express the source, say so in
your summary instead of reporting it done.

## Large builds: section by section

Build a big screen the way codegen grounds one — **a section at a time**, verifying each before moving
on, rather than emitting the whole tree blind and screenshotting at the end. Assemble the first
section, screenshot, fix, then the next — errors stay local and cheap to correct.

A section is **one `batch`**, not one call per level: each op names the parent an earlier op created
as `"$N"`, so the container, its rows, their text and the `set_layout_props` that fills them go in a
single atomic call — one undo step, rolled back whole if any op fails.

```json
{
  "ops": [
    {
      "tool": "create_frame",
      "params": {
        "name": "Footer",
        "parentId": "12:3",
        "autoLayout": { "layoutMode": "VERTICAL", "itemSpacing": 24 }
      }
    },
    {
      "tool": "create_frame",
      "params": { "name": "Links", "parentId": "$0", "autoLayout": { "layoutMode": "HORIZONTAL" } }
    },
    { "tool": "set_layout_props", "params": { "nodeId": "$1", "layoutSizingHorizontal": "FILL" } },
    { "tool": "create_text", "params": { "parentId": "$1", "characters": "Pricing" } },
    { "tool": "create_instance", "params": { "componentId": "40:2", "parentId": "$1" } }
  ]
}
```
