# React

## Standalone Hooks

Use `use<Name>` only when logic needs React hooks or lifecycle semantics; otherwise use a function object. The primary file is `core/use<Name>.ts`. Add types, static values, helpers, hooks, stores, and `index.ts` only when needed.

Follow the Rules of Hooks. For a substantial hook, order props destructuring, hook calls, variables, functions, effects, then return. Keep effect dependencies stable and provide cleanup for subscriptions and listeners; introduce a manual `AbortController` only when the hook's cancellation contract requires it.

## Component Objects

Use PascalCase folders and names, a minimal `index.ts` and only needed owned helpers, hooks, stores and internal components.

- JSX and layout in `core/<ComponentName>.tsx`, styles in `core/<ComponentName>.module.scss`.
- Props in `types/I<ComponentName>Props.ts`. For response subsets with identical names and meaning use `Pick` on the response or nested type. Otherwise define separate props.
- With props or logic require `core/use<ComponentName>.ts`. Omit only if both are absent. Pass only the original object as `use<ComponentName>(props)`, never reconstruct, spread or enumerate it at the call site. A pure owned hook alone needs no client directive.
- Destructure and normalize props inside the hook. Keep business logic and substantial derivations there. Compute before returning. Expose only existing variables and handlers, normally shorthand. Renaming is allowed (`{ className: rootClassName }`), calls and calculations inside that object are forbidden.
- JSX uses returned values and handlers. Small presentation combinations like `cn(st.root, className)` may stay in JSX. Spread deliberately extracted DOM attributes onto their intended element or installed primitive.
- Use layout styles like parent `gap` instead of space nodes or spacer characters. Preserve inline word boundaries. Use object syntax for boolean classes when supported, e.g. `cn(st.root, { [st.root_expanded]: isExpanded })`. Verify class strings, order, omissions and evaluated expressions for both branches.

Internal components under parent `core` require decomposition or reuse, follow the same structure, own local types and helpers and get no stories. Lift types only when both use them. Specialized wrappers in `hocs` follow these rules and compose the primary component without duplication.

In multi-step dialogs the parent coordinates shared form, cross-step state and navigation. Each step hook owns actions, field cleanup and request errors. Style each step in its own SCSS Module. Shared markup styles belong to the rendering component. Steps never import the dialog's module.

## Primitives, Accessibility, and Client Boundaries

Use a suitable already installed headless or UI primitive before duplicating it. If none exists, implement locally unless the user explicitly asks to consider a new dependency.

Use semantic HTML, keyboard interaction, visible focus and correct label, error and description relationships. Let visible text name native links and buttons without redundant ARIA. Give icon-only controls accessible names. Hide decorative SVGs from assistive technology and provide equivalent text for meaningful icons.

In Next.js App Router, Server Components are the default. Add `use client` at the smallest boundary requiring state, effects, handlers, browser APIs, client hooks, or a client-only library. Confirm material public architecture changes only if they exceed existing authorization.
