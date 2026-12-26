# From design layers to stylesheet rules

Read the project's styling configuration and the owning component's public API. The Figwright styling profile helps locate conventions. Generated class names and fuzzy matches need verification. Apply [Amy SCSS](../../../references/frontend/scss.md) for Sass work under the [shared workflow](../../../references/shared/workflow-and-authority.md).

- Map semantic regions to the project's selectors. Keep separate element classes searchable. A descendant selector changes specificity and requires an ancestor, so check the rendered DOM before using one.
- Distinguish a state on the same element (`&:focus-visible` or a modifier) from a child selector. Check the compiled class, CSS Module export and JSX binding together. Preserve required public names.
- Use actual tokens, utility scales and responsive conventions. Verify theme inheritance, CSS variable scope, unit conversion and emitted declarations in the browser. Confirm that replacing a literal with a token preserves meaning across themes.
