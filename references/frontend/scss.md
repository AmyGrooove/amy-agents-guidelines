# SCSS

## Ownership and Imports

- `global.scss` is the only application-level CSS entry. It composes reset, runtime tokens, base typography, and global element styles, never component collections.
- `reusable.scss` is the compile-time public entry forwarding Sass functions, mixins, and compile-time variables. It emits no CSS.
- `variables` owns tokens: themeable runtime values are CSS custom properties; Sass-required data such as breakpoint maps uses Sass variables or maps.
- `mixins` owns repeated declaration patterns, not full component designs. `functions` owns pure Sass transformations. `reset.scss` owns normalization only.
- Typography, animation, and responsive resources are created only when real files require them.
- Every consumer stylesheet, including a module, includes the reusable entry at the top after required Sass built-ins, even if it currently uses no forwarded member.
- Files implementing `shared/styles` import direct dependencies and never import `reusable.scss` back. `global.scss` composes internal partials through direct relative imports.

## Selectors and Values

- `.root` styles the top DOM element. Put component-wide variants in root modifiers. Pass the variant state from the hook and define its layout, icon sizes, typography, and descendant overrides in the modifier.
- When several dimensions vary together, group them by size in a Sass map and generate the modifiers from it. Check all affected elements at each size.
- Prefer existing custom properties, variables, mixins, and tokens. An explicit request for a new color or token authorizes that addition. Ask only when a material palette decision falls outside the request or cannot be resolved from the project design.
- Literal colors appear only in the token-definition layer. `transparent`, `currentColor`, `inherit`, and values derived from approved tokens with `color-mix` or an approved Sass function are allowed elsewhere.
- Prefer pixel values divisible by four. Exempt 1px/2px borders, outlines, separators, optical adjustments; typography and line-height; fluid/intrinsic values; aspect ratios; transforms; runtime custom-property values; breakpoints; and installed-primitive requirements. Other exceptions require a concrete design or runtime reason.
- Allowed units are semantic unitless values; `px`; `%`, `rem`, `em`, `ch`; `vw`, `vh`, `dvh`, `svh`, `lvh`; `fr`; `deg`; `ms`, `s`. Prefer `rem` for root-scalable typography, `em` for intentionally element-relative sizing, and `ms` for ordinary sub-second motion.
- Do not use `!important` by default. A narrowly scoped selector and property may use it only for justified integration with a third-party style or component after available configuration, styling APIs, and ordinary cascade are insufficient. Report the justification in the result; do not add a code comment unless requested. Do not use it for an ordinary specificity problem.
- Omit declarations already covered by browser defaults. Before adding a component reset or removing an apparently redundant declaration, check browser defaults, the active reset, the resulting cascade, and related declarations emitted by mixins. Preserve intentional resets and state overrides.
- Prefer pseudo-elements for decoration and flexbox when it is the correct layout model. Prefer `gap` for uniform spacing between siblings when it preserves the layout.
- Prefer one-word class names, otherwise camelCase. Use underscore modifiers such as `&_disabled`. Nest component-owned state modifiers, native states such as `&:focus-visible`, and pseudo-elements under the element's class. Keep native states in their owning class blocks when declarations match. Check compiled selectors and cascade after changing state selectors.
- Preserve the public state attributes exposed by installed UI primitives and use them for primitive-owned states.
- Define each class's base styles at top level. In SCSS Modules, give distinct elements separate rules. Keep related declarations and mixin calls together without blank lines.
- For local overrides that need more specificity, prefer nesting under an existing parent over repeating the target class. Check compiled specificity against the overridden rule. Keep meaningful selector nesting to at most three levels; control directives and media wrappers do not count.
- In affected SCSS Modules, remove empty class rules and their unused JSX class references.
- Prefer logical properties unless a physical side or axis is intentional.

## Data-driven visuals

When a visual has fixed segment colors and order, define the gradient and its state modifier in the component SCSS Module. Compute the total and segment boundaries in the owned hook and pass the boundaries as CSS custom properties. For example, a progress ring can use `conic-gradient(var(--color-complete) 0% var(--progress-end), var(--color-remaining) var(--progress-end) 100%)`. Check zero-width segments, empty data, and loading where supported.

## Responsive and Motion

Keep viewport breakpoints in one Sass map and expose named shared responsive mixins. CSS custom properties may mirror values at runtime but cannot be media-query conditions. Prefer mobile-first `min-width`; preserve a coherent existing direction, or use `max-width` for a genuinely desktop-first design or bounded override. Raw media queries are allowed for non-viewport features or a one-off condition outside the shared set.

Prefer supported modern CSS. Use `:has` and `:focus-within` when they reduce component logic safely. Existing browser requirements win; critical interaction or layout needs a fallback, while non-critical newer behavior may progressively enhance.

When changing focus styles or overflow around focusable elements, check that scroll containers leave room for the focus outline on all four sides.

Provide reduced-motion behavior for non-essential or automatic animation, including equivalent runtime checks for JavaScript motion.

Keep the Sass graph acyclic. Do not introduce CSS Layers without a separate decision for a concrete cascade problem. Preserve coherent existing layers.
