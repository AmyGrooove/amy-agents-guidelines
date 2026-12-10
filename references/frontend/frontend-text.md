# Frontend Text

Write text used only inside code, including test and Storybook descriptions, in Russian. Do not add locale switching or an i18n dependency without a separate decision.

When a project already supports localization, use its existing catalogs and text accessors for the owning layer. Use their typed parameters for interpolated messages and verify changes in every supported locale.

When a component's owned hook reads a catalog, return it as `text` and access its keys where they are used, such as `text.navigation.home` in JSX. Omit variables that only alias a catalog entry or branch.

Render visible component text with the project's shared typography component when available and preserve its defaults. Set component-specific typography in the SCSS Module using the project's typography mixin where available. Use typography props when the stylesheet cannot express the override.

For projects without localization, write user-facing text in Russian and use these centralized sources by default:

- `shared/static/SHARED_DICTIONARY.ts` for portable text consumed by `shared` and `providers`;
- `entities/services/static/DICTIONARY.ts` for all project-specific text consumed by `entities`, pages or routes, and `app`.

The project dictionary is one global source nested by meaningful page, feature, object, and section areas. Do not create local per-component or per-page dictionaries.
