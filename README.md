# Amy Agents Guidelines

Плагин для Codex со стандартами Amy для TypeScript, React и NestJS. Помогает проектировать интерфейсы, переносить макеты из Figma в код и поддерживать документацию проекта.

## Установка

Выберите marketplace с плагином Amy через `codex plugin marketplace list`. Если локальный marketplace ещё не подключён, добавьте его командой `codex plugin marketplace add /path/to/marketplace`.

Укажите имя marketplace вместо `marketplace-name`.

```sh
codex plugin add amy-agents-guidelines --marketplace marketplace-name
```

## Как пользоваться

Откройте проект в Codex и опишите задачу. Агент сам выберет подходящие навыки.

- «Собери форму входа на React из компонентов проекта и проверь её на телефоне».
- «Добавь в NestJS метод получения списка заказов с пагинацией».
- «Перенеси выделенный экран из Figma в код и сравни результат с макетом».
- «Инициализируй Variables в Figma из токенов проекта, только если в файле и подключённых библиотеках нет подходящей системы переменных».

Чтобы настроить документацию для следующих чатов, отправьте [`$amy-init`](skills/amy-init/SKILL.md). Агент обновит `AGENTS.md`, составит карту проекта, настроит сбор замечаний и опишет дизайн, если в проекте есть интерфейс. Для одного раздела можно уточнить запрос, например `$amy-init только дизайн`.

Для проверки без правок вызовите [`$review-implementation`](skills/review-implementation/SKILL.md). Агент сверит результат с запросом и проверит, как изменения влияют на остальной код.

## Подключение Figma через Figwright

1. Убедитесь, что в `PATH` доступны Node.js 20.19.x или 22.12+ и npm. При первом запуске встроенный MCP-сервер установит зависимости из npm или локального кэша.
2. Откройте макет в Figma и запустите в нём [Figwright](https://github.com/awdr74100/figwright).
3. В новом чате Codex попросите проверить подключение. Статус `server-only` означает, что сервер запущен, но файл Figma ещё не подключён.

Для проверки без изменений попросите Amy проверить выбранный компонент. Инструмент `amy_figma_check` показывает подключение, проверяет границы элементов в Auto Layout и по запросу возвращает превью. Возможную обрезку агент сверяет с изображением.

Для диагностики задержек ищите в stderr MCP строки с префиксом `[amy-figwright]`. В них указаны имя вызова, статус и время в миллисекундах. `direct` обозначает прямой запрос, `internal` — вложенный вызов Figwright, `adapter` — общее время проверки или поиска по индексу с учётом очереди и вложенных вызовов.

Материалы [Figwright](https://github.com/awdr74100/figwright/tree/main/skills) используются по [лицензии MIT](figwright/LICENSE).

## Локальные тесты и валидация

Из корня репозитория запустите проверки плагина, ссылок и выбора навыков.

```sh
node scripts/verifyPlugin.mjs .
node scripts/evaluateRouting.mjs check
node --test scripts/__tests__/*.test.mjs
```

После [обновления плагина](AGENTS.md) сравните установленную копию с исходниками командой `node scripts/verifyInstalledPlugin.mjs /path/to/installed/plugin`.

### Объём инструкций

Для статического замера укажите локальный [словарь OpenAI](https://openaipublic.blob.core.windows.net/encodings/o200k_base.tiktoken). Одним и тем же скриптом можно сравнить две копии плагина.

```sh
node scripts/measureGuidance.mjs /path/to/o200k_base.tiktoken /path/to/previous/plugin
node scripts/measureGuidance.mjs /path/to/o200k_base.tiktoken
node scripts/measureGuidance.mjs --check /path/to/o200k_base.tiktoken
```

Для каждого сценария суммируются полные файлы выбранного набора с переводами строк LF, без повторов. Для Figma взяты навыки и обязательные чтения из `figma-build-01`. Общий workflow входит в каждый набор. Описания всех навыков и самопроверка показаны отдельно. Выбор разделов, дополнительные чтения, код и инструменты меняют расход в реальном чате. Для оценки поведения используйте [парные прогоны](references/shared/routing-evaluation.md#fresh-codex-sessions).

Перед выпуском запускайте `--check`. Рост любого показателя сверх [бюджета](scripts/guidance-budgets.json) завершает проверку с кодом 1. Меняйте лимит только после проверки причины и качества. Для [слепого сравнения](scripts/replay-cases/README.md#blind-comparison) оценивайте правки до просмотра журналов и расхода токенов.
