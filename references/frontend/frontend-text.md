# Frontend Text

Write text used only inside code, including test and Storybook descriptions, in Russian. Do not add locale switching or an i18n dependency without a separate decision.

When a project already supports localization, use its existing catalogs and text accessors for the owning layer. Use their typed parameters for interpolated messages and verify changes in every supported locale.

Bind the full catalog as `text` in hooks, components, stories, and functions outside React. Access full paths such as `text.navigation.home` at each use. Do not destructure or alias branches or entries. When a component needs its owned hook's catalog, return `text` from the hook.

Render visible component text with the project's shared typography component when available and preserve its defaults. Set component-specific typography in the SCSS Module using the project's typography mixin where available. Use typography props when the stylesheet cannot express the override.

For projects without localization, write user-facing text in Russian and use these centralized sources by default:

- `shared/static/SHARED_DICTIONARY.ts` for portable text consumed by `shared` and `providers`;
- `entities/services/static/DICTIONARY.ts` for all project-specific text consumed by `entities`, pages or routes, and `app`.

The project dictionary is one global source nested by meaningful page, feature, object, and section areas. Do not create local per-component or per-page dictionaries.
