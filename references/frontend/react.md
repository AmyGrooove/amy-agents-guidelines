# React

## Standalone Hooks

Use `use<Name>` only when logic needs React hooks or lifecycle semantics; otherwise use a function object. The primary file is `core/use<Name>.ts`. Add types, static values, helpers, hooks, stores, and `index.ts` only when needed.

Follow the Rules of Hooks. For a substantial hook, order props destructuring, hook calls, variables, functions, effects, then return. Keep effect dependencies stable and provide cleanup for subscriptions and listeners; introduce a manual `AbortController` only when the hook's cancellation contract requires it.

## Component Objects

Component folders and names use PascalCase. Use:

- `core/<ComponentName>.tsx` for JSX and layout;
- `types/I<ComponentName>Props.ts` for props;
- `core/use<ComponentName>.ts` whenever the component has props or logic;
- `core/<ComponentName>.module.scss` for owned styles;
- only necessary owned helpers, hooks, stores, internal components, and a minimal `index.ts`.

A component with props or logic passes the original props object as the sole argument to its owned hook: `use<ComponentName>(props)`, for example `useTooltip(props)`. Destructure and normalize props inside the hook; do not rebuild, spread, or enumerate them at the call site. Omit the hook only when there are neither props nor logic. A pure owned hook does not itself require `use client`; add that directive only when the component boundary uses client React features, browser APIs, or a client-only library.

JSX uses values and handlers returned by the hook. Small presentation-only combinations of these values and styles, such as `cn(st.root, className)`, may stay in the component. Keep business logic, prop normalization, and substantial derived computations in the hook. A deliberately extracted DOM-attribute rest object may be spread onto its intended element or installed primitive.

Use layout styles such as parent `gap` for visual spacing between JSX elements. Avoid explicit space nodes or spacer characters for layout. Preserve word boundaries in inline prose.

Pass boolean-controlled classes to the project's `cn` as an object when supported, for example `cn(st.root, { [st.root_expanded]: isExpanded })`. When rewriting conditional class selection, check that both outcomes preserve the class string and order, omission of absent classes, and which class expressions are evaluated.

The owned hook computes derived values before `return`. Its returned object only exposes existing variables and handlers, normally through shorthand properties: `return { className, content, handleOpenChange }`. A property may rename an existing variable. Do not call functions or compute expressions in this returned object; for example, compute `const rootClassName = cn(st.root, className)` first if the hook owns that combination, then return `{ className: rootClassName }`. This hook-return rule does not restrict the component's returned JSX or its small presentation-only combinations.

An internal component may live under the parent's `core` when decomposition or reuse justifies it. It follows the same object structure and owns its local types and helpers. Lift a type to the parent only when both use it. Internal components do not get stories.

When component props use a subset of a response with the same field names and meaning, use `Pick` on the response type or the relevant nested type. Define separate props when the component accepts a different shape or meaning.

In a dialog composed of step components, keep each step's actions, field cleanup, and request error handling in its own hook. The dialog coordinates the shared form, state carried between steps, and navigation. Put step-specific styles in the step's SCSS Module and shared markup styles in the module of the component that renders that markup. Steps do not import the dialog's SCSS Module.

The `hocs` folder name is intentional for specialized wrappers such as `NumberInput` or `SingleToggle`. Such objects follow the same component rules and compose the primary component rather than duplicating it.

## Primitives, Accessibility, and Client Boundaries

Use a suitable already installed headless or UI primitive before duplicating it. If none exists, implement locally unless the user explicitly asks to consider a new dependency.

Use semantic HTML, keyboard interaction, visible focus, and correct label, error, and description relationships. When visible text already names a native link or button, let that text supply its accessible name and omit redundant `aria-label` or `aria-labelledby`. Give icon-only controls an accessible name.

In Next.js App Router, Server Components are the default. Add `use client` at the smallest boundary requiring state, effects, handlers, browser APIs, client hooks, or a client-only library. Confirm material public architecture changes only if they exceed existing authorization.
