# 0003 — Формализация технического стека

> [ADR 0417](0417-esm-workspace-packages.md) устанавливает ESM-only и Node >=22.12.0 для пяти новых пакетов. [ADR 0475](0475-workspace-only-distribution.md) отменяет монолит и отдельную сборку CommonJS. Корень приватный.
> [ADR 0422](0422-three-public-packages.md) заменяет dates из ADR 0419 пакетом ui-shared. Три публичных пакета core, plugins, ui и два внутренних ui-primitives, ui-shared выпускаются в одной версии.
> [ADR 0420](0420-shared-virtualizer.md) закрепляет поставку TanStack Virtual через внутренний вход ui-primitives для раздельных пакетов.
> [ADR 0421](0421-unified-plugins.md) включает используемый код dnd-kit в @tessera-grid/plugins.

- **Статус:** Принято
- **Дата:** 2026-08-05

> **Актуализировано (2026-12-14).** PhoneField поставляется в /ui с @maskito/phone 5.7.0, libphonenumber-js 1.13.18, intl-tel-input/data 29.5.13 и локальными SVG country-flag-icons 1.6.20. Сборка включает их в dist, потребитель не устанавливает их отдельно ([ADR 0290](0290-public-phone-field.md)).
>
> **Актуализировано (2026-11-19).** `use-sync-external-store/shim` и его `with-selector`
> подменяются в сборке ESM-адаптером `src/lib/util/useSyncExternalStore.ts` на нативном хуке
> React: CJS-поставка оставляла `require("react")` в ESM-файлах `dist` и роняла runtime у
> потребителя. Список `external` не изменился; адаптер бандлится и проверяется `check:package`.
> Контракт подписки с селектором проверяет EV11 ([ADR 0091](0091-environment-compatibility.md)).
>
> **Актуализировано (2026-09-15).** Стек приведён к текущему состоянию кода: TanStack
> Table **v9** (состояние — TanStack Store, [ADR 0026](0026-migrate-to-tanstack-v9.md));
> контролы — примитивы **Base UI** со стилями на **CSS Modules** (не Tailwind-утилиты и не
> `cva`); тема — трёхуровневые токены `--qrl-ref/sys/comp`
> ([ADR 0019](0019-token-architecture.md)), статически в `core/themeVariables/theme.css`.
> `tailwind-merge`/`cn` и `cva` удалены; `motion` объявлен, но не используется.
> **Актуализировано (2026-11-08).** TanStack Table — 9.3.1; peer `@tanstack/react-table` на время
> внедрения своего движка строк был `>=9.3.1 <9.4` ([ADR 0200](0200-own-row-engine.md), этап 0);
> с этапа 5 (2026-11-09) — снова `^9`.
>
> **Актуализировано (2026-11-06).** Tailwind не попадает в `dist`: `@import 'tailwindcss'` убран из
> `DataGrid.module.css`, вместо глобального сброса — сброс под корнем темы (ADR 0019, TK7, TI-11);
> плагин `@tailwindcss/vite` подключает только Storybook (`.storybook/main.ts`).
>
> **Актуализировано (2026-10-17).** Витрина — **Storybook 11** на предрелизе
> `11.0.0-alpha.6`, зафиксированном точной версией (встроенное решение 8).

## Контекст

К моменту этого ADR ранние решения фиксировали только _headless-ядро_: TanStack Table
([0004](0004-core-on-tanstack-table.md)), TanStack Virtual
([0005](0005-virtualization-tanstack-virtual.md)) и dnd-kit
([0006](0006-dnd-with-dnd-kit.md)). Рантайм-слой контролов и стилизации —
примитивы, утилитарный CSS, токены темы — сложился позже и **до настоящего ADR не был
зафиксирован ни в одном решении**, а `AGENTS.md` и `docs/**` не описывали его полно. Этот
ADR закрывает пробел (сам слой позже детализируют [0017](0017-ui-components.md),
[0018](0018-external-theming.md), [0019](0019-token-architecture.md)).

Нужен единый формальный источник правды о полном стеке, на который ссылаются
`AGENTS.md` и архитектурные документы, чтобы перечни библиотек не расходились с
`package.json` и кодом.

## Решение

Зафиксировать полный технический стек как единый источник правды и **поддерживать его
актуальным** (перечень ниже сверяется с `package.json` и кодом; правки — датированной
пометкой в шапке). Внутри — несколько связанных решений, ранее нигде не записанных.

### Слои стека

| Слой                            | Что                                                                                                                                                                                                                                          | Поставка                                       |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **Peer (приносит потребитель)** | `react` 18/19, `react-dom`, `@tanstack/react-table` **v9** (состояние — TanStack Store, `@tanstack/react-store`)                                                                                                                             | `peerDependencies`; `external` в сборке        |
| **Headless-ядро**               | TanStack Virtual — исходники в `src/vendor/tanstack-virtual/` ([ADR 0143](0143-tanstack-virtual-fork.md)), `@dnd-kit/{core,sortable,modifiers,utilities}`                                                                                    | `@dnd-kit/*` — `external`; virtual — бандлится |
| **Примитивы контролов**         | **Base UI** (`@base-ui/react`) — фундамент shadcn (Button, Tooltip, Switch, Checkbox…)                                                                                                                                                       | **бандлится в `dist`**                         |
| **Стилизация контролов**        | **CSS Modules** на примитивах Base UI; `clsx` для склейки классов. Tailwind v4 (`@tailwindcss/vite`) + `tw-animate-css` — build-time, для `@theme`-моста shadcn-токенов в Storybook (`src/styles/global.css`), а не для утилит в компонентах | clsx — бандлится; Tailwind — build-time        |
| **Контролы (`ui/`)**            | компоненты на примитивах Base UI со стилями в CSS Modules (`Switch`, `Tooltip`, `IconButton`, `Skeleton`, `LinearProgress`, `Bubble`); CLI `shadcn` — devDep, каталог `ui/shadcn` не используется                                            | код в репозитории; бандлится                   |
| **Иконки**                      | `lucide-react` — набор по умолчанию, переопределяемый через `IconsContext`                                                                                                                                                                   | бандлится                                      |
| **Календарь**                   | `@daypicker/react` v10 (+ `date-fns` 4, `@date-fns/tz`) — фильтр дат, ленивый модуль ([ADR 0047](0047-date-filtering.md))                                                                                                                    | бандлится                                      |
| **Стилизация грида**            | **CSS Modules** (`*.module.css`) для раскладки; тема — трёхуровневые токены `--qrl-ref/sys/comp` в `core/themeVariables/theme.css` ([ADR 0019](0019-token-architecture.md))                                                                  | подключается по модулям (ADR 0474)             |
| **Анимация (задел)**            | `motion` — объявлена, **пока не импортирована**; зарезервирована под будущие анимации                                                                                                                                                        | бандлится по факту использования               |
| **Сборка**                      | **Vite 8** (lib mode, ESM, `preserveModules`), TypeScript Compiler API                                                                                                                                                                       | —                                              |
| **Язык / типы**                 | **TypeScript `~6`** (текущая сборка использует Compiler API TS 6, переход на [новый API TS 7.1](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1/) проверяется отдельно)                                                  | —                                              |
| **Тесты**                       | **Vitest 4** browser mode (Playwright/Chromium), `vitest-browser-react`; доступность — `axe-core` и эмулятор скринридера `@guidepup/virtual-screen-reader` ([ADR 0033](0033-a11y-tree-and-virtual-screen-reader.md))                         | —                                              |
| **Качество**                    | Knip (файлы, экспорты и зависимости), ESLint 10 (flat config) + `typescript-eslint` + `eslint-plugin-react-hooks` (классические правила); Prettier                                                                                           | —                                              |
| **Витрина**                     | **Storybook 11** (`11.0.0-alpha.6`, точная версия; `@storybook/react-vite`); `@faker-js/faker`, `@fontsource/inter`                                                                                                                          | dev-only                                       |
| **Числовой ввод**               | Maskito 5.7.0 (core, kit, react) через [адаптер](0279-public-numeric-fields.md)                                                                                                                                                              | бандлится для NumberField и DecimalField       |
| **Пакетный менеджер**           | **pnpm 10.30.1** (Node 26.15.1 LTS), `pnpm-lock.yaml`                                                                                                                                                                                        | —                                              |

### Встроенные решения

1. **Примитивы контролов — Base UI.** Фундамент headless-примитивов (Button,
   Tooltip, Switch, Checkbox…) — `@base-ui/react`, база shadcn.
2. **Примитивы бандлятся, а не peer.** `@base-ui/react`, `clsx`, `lucide-react`
   собираются в пакеты. `tools/build/build-workspace.mjs` определяет внешние зависимости и границы поставки по [ADR 0475](0475-workspace-only-distribution.md).
3. **Стилизация — CSS Modules.** И раскладка грида, и контролы (примитивы Base UI)
   стилизуются **CSS Modules** (`*.module.css` + BEM), классы склеиваются `clsx`.
   Tailwind-утилиты в компонентах библиотеки **не применяются** (`cva` и
   `tailwind-merge`/`cn` удалены). Tailwind остаётся
   build-time для `@theme`-моста shadcn-токенов в Storybook (`src/styles/global.css`).
4. **Тема — трёхуровневые токены (ADR 0019).** Источник, шиппящийся с библиотекой, —
   `core/themeVariables/theme.css` (импортится из `DataGrid.tsx`): `--qrl-ref-*`
   (primitive) → `--qrl-sys-*` (semantic, тема-зависимы, мост к shadcn-именам) →
   `--qrl-comp-*` (component). Проп `colorMode` вешает класс `.dark` на обёртку грида;
   в dark значения **меняются** в semantic-уровне (не «одинаковы» — см.
   [ADR 0019](0019-token-architecture.md) T-R5). `src/styles/global.css` (`@theme
inline`, палитра «Vercel Inspired») — **только Storybook**, в `dist` не входит.
5. **Автоматические импорты CSS** по [ADR 0474](0474-automatic-css-only.md).
6. **Только `clsx` для склейки классов.** `cn` (`twMerge(clsx(...))`) и
   `tailwind-merge` удалены вместе с уходом контролов на CSS Modules: разруливать
   конфликтующие Tailwind-утилиты нечего, а `twMerge` на каждый рендер в горячем
   пути грида — оверхед без пользы. Классы склеиваются `clsx` напрямую.
7. **Ошибка декларации роняет сборку.** Диагностика Compiler API при выпуске деклараций останавливает сборку. Тесты и истории не входят в опубликованные типы.
8. **Storybook — предрелиз 11, точной версией.** Перед `play` и `afterEach` Storybook
   ждёт конца анимаций страницы; Storybook 10 бесконечными считает только CSS-анимации,
   а волна скелета ([ADR 0121](0121-shared-skeleton-wave.md)) — бесконечная анимация
   WAAPI. Пока виден скелет, каждая смена аргумента ждала таймаута 5 с, и ответ превью
   со старыми аргументами возвращал переключатель Controls назад. В 11 бесконечной
   считается любая `KeyframeEffect` с `iterations: Infinity`. Все пакеты
   `storybook`, `@storybook/*` и `storybook-addon-pseudo-states` — одной точной
   версией, без `^`: предрелизы ломают совместимость между альфами. Переход на релиз
   11 — заменой версии. У `storybook dev` в 11 нет флага `--no-open`. Storybook — только
   dev, в `dist` и к потребителю не попадает.

## Переход на pnpm

Для подготовки отдельных пакетов выбран [изолированный режим pnpm](https://pnpm.io/10.x/settings#nodelinker). Он уменьшает доступность неявных зависимостей при разработке. Импорты из корня остаются возможными, поэтому проверку архивов в чистом приложении с npm сохраняем. Версию менеджера фиксирует packageManager. По [ADR 0407](0407-node-lts-pnpm-workspaces-nx.md) корень и сайт используют pnpm workspaces и общий lockfile, фикстура React 18 изолирована. В CI обязательна установка с --frozen-lockfile. Nx 24.1.1 управляет графом задач и локальным кэшем. Для самостоятельных пакетов core, ui и ui-primitives границы поставки и проверку архивов определяют [ADR 0408](0408-core-controls-packages.md), [ADR 0413](0413-ui-primitives.md) и [ADR 0414](0414-standalone-ui.md). Решение уточняет команды в ADR 0091, 0099, 0103 и 0113.

## Следствия

- **+** Единый источник правды о стеке; `AGENTS.md` и `docs/**` ссылаются на него
  вместо дублирования перечней, которые устаревают.
- **+** `dist` самодостаточен — потребитель приносит только React, TanStack Table
  и (транзитивно) dnd-kit; примитивы и стили уже внутри.
- **+** Контролы на примитивах Base UI + CSS Modules: полный контроль над разметкой и
  стилями, та же тема-зависимость через токены `--qrl-*`, что и у грида.
- **+** Один слой стилей (CSS Modules) — Tailwind остаётся лишь build-time для
  Storybook; контрибьютор не смешивает утилиты с CSS-модулями.
- **−** Больше размер бандла — примитивы Base UI внутри `dist`.
- **−** Тема грида зависит от токенов: `--qrl-comp-*` тянут `--qrl-sys-*`, а те —
  мост к shadcn-именам с fallback на `--qrl-ref-*` ([ADR 0019](0019-token-architecture.md)).
- **−** Витрина и тесты каталога стоят на предрелизе Storybook: альфа может
  ломать API между версиями, переход на следующую — с полным барьером.
- ADR **0004–0007 не отменяются** — ядро по-прежнему headless и компонуется, а не
  форкается; этот ADR лишь формализует рантайм-слой контролов и стилизации поверх него.

### Отвергнутые альтернативы

- **Сделать примитивы peer-зависимостями** — переложило бы установку небольшого
  набора библиотек на потребителя и усложнило бы DX ради спорной экономии размера.
  Выбран бандл в `dist`.
- **Стилизовать контролы на CSS Modules, а не на Tailwind** — потеряли бы
  токен-систему и скорость авторства shadcn-контролов. Гибрид оставляет CSS Modules
  там, где они сильны (раскладка грида), и берёт Tailwind там, где силён он (контролы).
- **Не объявлять `motion`** — оставлена как задел под запланированные анимации;
  додержать объявленной дешевле, чем вводить зависимость позже.

## Браузер установленного потребителя

Для apps/grid-e2e используем @playwright/test той же версии, что и Playwright в Vitest, и @nx/playwright той же версии, что и Nx. Обе зависимости нужны только при разработке. [Контракт приёмки](../handbook/how-we-release.md) отделяет проверку браузера на архивах от тестов исходников.
