# Переименование Tessera в Quarelle

> Архив. Статусы и задания ниже относятся к периоду миграции. См. [текущую структуру](../architecture/packages.md) и [задачи выпуска](../roadmap.md#готовность-к-выпуску-quarelle).

Статус — пакеты и проекты Nx переведены на @quarelle. В Storybook, документации и интерфейсах используется Quarelle. Публикация не выполнялась. [Приёмка архитектуры](libs-migration-plan.md#предварительная-приёмка-перед-quarelle) и [состав поставки](../architecture/packages.md) задают исходную точку.

## Что меняется

Бренд — **Quarelle**. Репозиторий — `quarelle/quarelle`. В коде и локальных сборках используется `@quarelle`. Права на публикацию нужно подтвердить отдельно.

| Назначение                           | Прежде                        | Сейчас                    |
| ------------------------------------ | ----------------------------- | ------------------------- |
| Ядро                                 | @tessera-grid/core            | @quarelle/core            |
| Каталог плагинов                     | @tessera-grid/plugins         | @quarelle/plugins         |
| UI Kit                               | @tessera-grid/ui              | @quarelle/ui              |
| Внутренняя зависимость ядра          | @tessera-grid/core-runtime    | @quarelle/core-runtime    |
| Внутренняя зависимость плагинов и UI | @tessera-grid/plugins-runtime | @quarelle/plugins-runtime |

Только первые три имени предназначены для импортов приложений. Оба runtime устанавливаются транзитивно. Сохраняем одну версию и [граф поставки](../../tools/workspace/workspacePackages.ts). Пять других имён Nx — workspace, docs, storybook-grid, storybook-ui и storybook-tests — получили тот же префикс и остаются служебными. 119 исходных проектов, их теги, границы и каталоги apps, libs, packages, tests и tools сохраняются.

## Уже готово

- ✓ [Брендбук и графика](../../brand/README.md) с названием Quarelle и знаком Andamento.
- ✓ [Предметные имена TypeScript](../handbook/packages-and-boundaries.md). Сохраняем DataGrid, useCreateTable, Grid и Table по назначению. Компонентам и типам не добавляем брендовый префикс.
- ✓ [CSS-токены](../handbook/packages-and-boundaries.md) используют `--qrl-`.
- ✓ [Буфер обмена](../decisions/0436-grid-clipboard-type.md) пишет `application/vnd.quarelle.grid+json`. Чтение `application/x-tessera` и тесты совместимости остаются.
- ✓ Пять пакетов и три приложения проверены локально. Полная регрессия и удалённый CI остаются перед выпуском.

## 1. Зафиксировать исходное состояние и внешние адреса

Публичная проверка от 21 декабря 2026 года. Перед регистрацией и выпуском проверить доступность повторно.

- ✓ [Реестр npm для организации](https://registry.npmjs.org/-/org/quarelle/package) и [пользователя](https://registry.npmjs.org/-/user/quarelle/package) вернул `404 Scope not found`. У всех пяти целевых имён в таблице ответ `404 Not found`. С теми же именами под @tessera-grid и у прежнего монолита @tessera-grid/tessera публичных записей также нет. Проверка не выявляет закрытые пакеты или резервирование имени.
- Подтвердить создание [организации npm](https://docs.npmjs.com/creating-an-organization/) и права на публикацию под @quarelle. В текущем окружении npm whoami вернул ENEEDAUTH. Смена бренда сама по себе не задаёт версию релиза.
- ✓ [Старый адрес GitHub](https://api.github.com/repos/tessera-grid/tessera) и [новый](https://api.github.com/repos/quarelle/quarelle) возвращают один ID 1417116818, основная ветка master. Локальный origin пока указывает на старый адрес.
- Выбрать адрес сайта. Рекомендуемый основной домен — [quarelle.dev](https://pubapi.registry.google/rdap/domain/quarelle.dev). Альтернативы — [quarelle.com](https://rdap.verisign.com/com/v1/domain/quarelle.com) и [quarelle.app](https://pubapi.registry.google/rdap/domain/quarelle.app). Все три реестра вернули HTTP 404. Цену и возможность регистрации подтверждает регистратор.
- ✓ Для документации выбран сайт организации [quarelle.github.io](https://quarelle.github.io/) из репозитория `quarelle/quarelle.github.io`. Storybook Grid и UI Kit размещаются отдельно в Chromatic.
- ✓ Сверить экспорты и зависимости пяти манифестов и ID обычных сборок Storybook.
- Сохранить индексы публичной и визуальной сборок перед сменой заголовков. Записать, какой проект Chromatic содержит действующие эталоны.

Результат этапа — подтверждённая карта имён и адресов, с которой можно сравнить новую сборку. Регистрация, изменение внешних настроек и публикация требуют отдельного разрешения.

## 2. Переход на @quarelle

- ✓ Обновить корневой манифест, пять пакетов, приложения и tools/storybook. Синхронно поменять workspace-зависимости, peerDependencies, внутренние входы, ссылки на проекты Nx, цели, явные зависимости и lockfile средствами pnpm. Не обновлять версии сторонних библиотек.
- ✓ Перевести импорты и расширения модулей TypeScript в libs, apps, examples, tests, packages и tools. Проверить резолверы Vite и Vitest, TypeDoc, генерацию деклараций, ESLint, проверки границ, тесты потребителей и имена архивов. Включить изолированную фикстуру tools/react18 и её lockfile при наличии ссылок.
- ✓ Проверить синхронизацию версий в tools/release, сборку dist, автоматический CSS, идентичность контекстов и отсутствие ссылок на старый scope в поставляемых JS и декларациях. Не возвращать монолит или алиасы старых пакетов.
- ✓ Запустить check:workspace, build:packages, check:package-inputs, check:archives и тесты CI и выпуска. Сравнить экспорты с исходными после подстановки scope. В графе ожидаются те же 119 исходных проектов и 10 проектов поставки, приложений и инфраструктуры.

Nx показывает 119 исходных и 10 переименованных проектов. Проверены все пять архивов, установка в Docker, Chromium, 44 плагина, 91 тест архитектуры, CI и выпуска, сборки приложений и 14 тестов сайта. Состав экспортов и зависимостей манифестов сохранился. В обычных сборках совпали все 987 ID Storybook. Реестр npm для пакетов Quarelle не использовался.

## 3. Сменить отображаемое имя и сохранить ссылки

- ✓ Зафиксировать ID уже существующих историй по исходным индексам. В обычных сборках до перехода все 439 записей UI и 548 Grid имеют префикс `tessera-`. Это 923 истории и 64 страницы Docs. Визуальный каталог проверять отдельно, включая автоматически создаваемые варианты контраста.
- ✓ Поменять видимые заголовки Storybook, сортировку, фильтры, ссылки и проверки в tools/docs и tools/storybook. Сохранить существующие ID по образцу [VisualPopovers](../../apps/storybook-grid/stories/VisualPopovers.vr.stories.tsx). Сравнить множества ID и назначения ссылок, включая локальные индексы Chromatic.
- ✓ Обновить README на обоих языках, сайт, метаданные, навигацию, поиск, ссылки на исходники, примеры, описание пакетов, AGENTS.md и действующие инструкции. Обновить сообщения об ошибках и префикс диагностики вместе с тестами.
- ✓ Проверить URL, хранение настроек, переменные окружения, глобальные переменные тестов и временные каталоги. Результаты и предлагаемый порядок изменений приведены ниже.
- ✓ Проверить остатки старого имени. Допустимые случаи перечислить по точным путям и назначению — чтение старого буфера, стабильные ID, исторические ADR, CHANGELOG, инструкции перехода и исходная атрибуция. Не перезаписывать историю и лицензионные уведомления массовой заменой.

Сопоставлены ID, тип записи, название с учётом переименования, файл и экспорт. Совпали 987 публичных записей, 1 012 записей общего локального каталога и 2 417 записей двух индексов Chromatic, включая 1 425 вариантов повышенного контраста. Проверены 137 ссылок из документации. В Chromium по прежним адресам открыты выбор дизайн-системы, сортировка и стандарт геометрии. Диагностика использует префикс `[quarelle]`.

### Технические идентификаторы после ревью

В исходниках DataGrid и UI Kit не обнаружены собственные записи в localStorage, sessionStorage, IndexedDB или cookies. Приложения, сохраняющие состояние таблицы самостоятельно, выбирают свои ключи.

**Сохранить совместимость**

- В обоих каталогах оставить явные ID `tessera-*` согласно [правилу постоянных ссылок Storybook](https://storybook.js.org/docs/configure/user-interface/sidebar-and-urls). В Chromium витрина Design systems открылась с обоими параметрами `args=system:Tessera` и `args=system:Quarelle`. В `.storybook/preview.tsx` значение `palette=tessera` обозначает запасную палитру. Оставить его для прежних ссылок с globals.
- В `libs/plugins/features/cell-selection/src/clipboard.ts` оставить чтение `application/x-tessera`. Запись уже использует `application/vnd.quarelle.grid+json`.
- [Старый бэклог](../backlog.html) читает прежние отметки из `tsr-backlog-taken` без изменения хранилища. Задачи ведутся в [roadmap](../roadmap.md).
- ✓ Восстановить якорь `why-tessera-exists` в `docs/architecture/README.md` для прежних ссылок из roadmap и оглавления ADR. Новые ссылки направлять на текущий заголовок.

**Выполнено в рабочей копии**

- ✓ Заменить префикс `TESSERA_` на `QUARELLE_` одновременно у отправителей и получателей. `MIN_NODE` связывает prerelease.yml и проверку потребителя через [GITHUB_ENV](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands#setting-an-environment-variable). Проверить также tests/integration/ci.test.ts. `SEPARATE_GUIDES` связывает ci.yml и tools/ci-linux/run.sh с vitest.shared.ts. `ENGINE_CONTRAST` связывает tools/testing/test-engines.mjs и vitest.engines.config.ts.
- ✓ Для `PERF_RESULTS` и `PERF_INJECT_PCT` перевести текущий обработчик в examples/storybook/shared/**tests**/perf.commands.ts на новые имена. В tools/performance/perf-compare.mjs передавать обе пары переменных при запуске исторической ревизии в worktree. Проверить путь отчёта и величину добавочной нагрузки без длинного замера.
- ✓ Обновить вместе локальное правило ESLint и его проверку в tools/workspace/check-source-boundaries.mjs, имена плагинов tools/build, канал PLAY_ARGS, тестовые глобальные переменные и маркер утечек с ожидаемым путём в detector.test.tsx. Обновить имя фикстуры tools/react18 и префиксы временных каталогов вместе с .prettierignore.
- ✓ В tools/ci-linux/compose.yaml и run.sh используется /var/cache/quarelle-checks. Том quarelle-ci-linux-checks-cache заполняется при первом запуске. Прежний том не удалялся.

**Оставшиеся упоминания**

- `tools/performance/perfTools.ts` и `tests/integration/perfCompare.test.ts` обеспечивают совместимость старых замеров. В `docs/architecture/README.md` сохранён прежний якорь.
- В `apps/storybook-grid/stories/`, `apps/storybook-ui/stories/` и `tools/docs/highContrast.ts` сохранены ID. В `.storybook/preview.tsx` и `examples/storybook/shared/__mocks__/catalog.tsx` сохранено значение палитры.
- В `tools/workspace/sourceBoundaries.mjs`, `tools/workspace/check-source-boundaries.mjs`, `tools/workspace/check-workspace.mjs` и проверках в `tests/consumers/` старые имена служат для обнаружения запрещённых импортов. В `docs/architecture/packages.md` они показывают переход с монолита.
- История решений и замеров в `docs/decisions/`, `docs/research/`, `tools/research/widget-benchmark/` сохранена. Патч в `libs/runtime/virtualization/src/tanstack-virtual/` и исходные материалы в `docs/upstream/tanstack-virtual-pr/` не переименовывались.
- ✓ Локальный навык переименован в [quarelle-ui-kit](../../.agents/skills/quarelle-ui-kit/SKILL.md), файл проверки типа `GridFeatures` — в [gridFeatures.contract.ts](../../tests/integration/gridFeatures.contract.ts).

## 4. Подключить внешние сервисы

- При следующей загрузке в Chromatic проверить сопоставление снимков на стороне сервиса.

- После подтверждения адресов согласованно обновить ссылки GitHub, repository, bugs, homepage, канонические URL, sitemap и адрес назначения Pages. Проверить доступ workflow к сайту, ключ развёртывания и старые ссылки.
- Для Chromatic сохранить связь каждого каталога с его эталонами. Сейчас CI выбирает общий или раздельный режим по наличию UI-токена. Проверить Grid и UI независимо. Удалять общий режим после подтверждения обоих каталогов, отдельным изменением. Не смешивать разделение проектов со сменой ID.
- ✓ Проверить настройки GitHub Actions, правила основной ветки и последние запуски. Права npm проверяются отдельно на этапе 1.

### Аудит GitHub на коммите [f4de1d48](https://github.com/quarelle/quarelle/commit/f4de1d4851bedf26b266bc0620588d26066c1248)

Локальный HEAD совпадает с удалённым master. На GitHub ещё действует сборка npm. Все пять workflow активны и изменены локально. При переносе в Git важно включить новые файлы, в частности pnpm-lock.yaml, pnpm-workspace.yaml, nx.json, пакеты, приложения и tools/release/release.mjs. Одних изменений уже отслеживаемых файлов недостаточно.

- Обновить origin на `https://github.com/quarelle/quarelle.git`. Сейчас GitHub [перенаправляет старый адрес](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository). Манифесты пяти пакетов уже указывают на новый.
- После переноса запустить проверки на чистой копии новой ревизии в GitHub Actions. В [последнем CI](https://github.com/quarelle/quarelle/actions/runs/47769487400) упали проверка веса, TypeDoc, четыре шарда и проверка контрастных сценариев. Локально прошли проверка веса и 48 тестов CI, release, perf:compare, actionCatalog, debugActions и modelParity. Браузерные шарды целиком не повторялись. В логах есть предупреждения об устаревшей среде Node 20 у Actions v4. Обновление самих actions проверить отдельно от версии Node в .nvmrc.
- Проверить Perf compare с рабочей базой. На момент аудита тегов v* нет, расписание выбирает HEAD^. В [последнем прогоне](https://github.com/quarelle/quarelle/actions/runs/50760558908) ревизия 24824719 импортирует отсутствующий shortcutTitle. Сторона A остановилась до замеров. После смены HEAD проверить обе стороны и отчёт с метриками. Из последних 20 запусков 16 завершились с ошибкой, причина проверена для последнего.
- Перед выпуском провести полный Pre-release checks. В [плановом запуске](https://github.com/quarelle/quarelle/actions/runs/49362396631) проверка движков, React 18 и пакета пропущена по условию активности.
- ✓ Ограничить ручное развёртывание сайта тем же флагом DOCS_PAGES_ENABLED, что и при выпуске. Изменение пока только в рабочей копии.
- Настроить ключ записи в репозиторий сайта и секрет `DOCS_PAGES_DEPLOY_KEY` в `quarelle/quarelle`. После обновления `master` и проверки Chromatic выполнить [первое развёртывание](../decisions/0113-documentation-site.md#7-публикация).

У master нет обязательных проверок и действующих правил защиты. [ADR 0002](../decisions/0002-develop-on-master-human-owns-git.md) допускает прямую работу на master, а releaseTools проверяет успешный CI для SHA перед выпуском. Требование PR изменит этот процесс. Сначала отдельно рассмотреть запрет удаления ветки и принудительного push. У Actions по умолчанию права чтения, одобрение PR отключено. Разрешены все actions, фиксация по SHA не обязательна. Настройки GitHub при аудите не менялись.

## 5. Принять результат и подготовить выпуск

- ✓ Объединить CI и Docker через [граф Nx](quarelle-ci-nx-plan.md). Проверены состав задач, границы, кэш и контракты запуска. Следующая проверка — на свежих образах по [инструкции](../../tools/ci-linux/README.md).

- С чистым lockfile проверить холодную и повторную сборки пяти пакетов и трёх приложений. Проверить отсутствие старых путей в выходных файлах, подключение темы и лимиты. Повторно проверить установку архивов в Docker по шагам core → plugins → ui и отдельное подключение UI.
- Выполнить полную регрессию и удалённую матрицу CI перед выпуском. Сверить публичный API, обе локали, SSR, React 18 и 19, браузеры, визуальные эталоны и ссылки документации.
- Подготовить инструкцию перехода со старого scope и монолита. Проверить выпуск без записи версии и тегов. По отдельному разрешению выпустить единую версию в порядке core-runtime → plugins-runtime → core → plugins и ui. GitHub Release и публикация npm остаются разными операциями.
- После публикации проверить установку из реестра без локальных overrides и доступность документации. Только после этого решать судьбу опубликованных прежних пакетов. При сбое не снимать старые версии и не переключать рабочие ссылки на недоступный адрес.
