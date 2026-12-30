# Локальный CI на Linux

Создавайте отдельный проект Compose на каждый прогон. Все команды одного прогона
используют одинаковый `COMPOSE_PROJECT_NAME`. Запускайте их из корня репозитория.
Перед началом сверяйте файлы образа с будущим коммитом. Docker видит и новые файлы,
ещё не добавленные в Git. Изменения исходников требуют повторной сборки образа.

## Пробный план Affected (4а, B1)

Перед очередной полной проверкой можно записать, что выбрал бы Nx. На хосте из корня репозитория сохраните диапазон и хеши изменений вне репозитория. Для локальной правки база — `HEAD`. Для нескольких коммитов вместо него передайте полный SHA проверенного предка. Учитываются незакоммиченные изменения, новые пути, удаления и обе стороны переименования.

```powershell
$base = 'HEAD'
$snapshot = node tools/ci-linux/affected.mjs snapshot $base
if ($LASTEXITCODE) { throw 'Не удалось определить диапазон' }
$snapshot | Set-Content -Encoding utf8 ../quarelle-changes.json
docker compose -f tools/ci-linux/compose.yaml build tests
if ($LASTEXITCODE) { throw 'Сборка не завершена' }
$after = node tools/ci-linux/affected.mjs snapshot $base
if ($LASTEXITCODE -or $after -cne $snapshot) { throw 'Исходники изменились во время сборки. Повторите с начала' }
```

Повторная сверка на хосте обнаруживает в том числе новые пути, появившиеся во время сборки. Внутри образа нет истории Git. Команда `check` сверяет содержимое перечисленных путей и передаёт их стандартному `nx affected`. Состав задач задаёт Nx.

```powershell
Get-Content -Raw -Encoding utf8 ../quarelle-changes.json | docker compose -f tools/ci-linux/compose.yaml run -T --rm --entrypoint bash tests -c 'node tools/ci-linux/affected.mjs check > /tmp/changes && pnpm exec nx affected --stdin -t test-local test test-stories check-tests check-theme-tokens typecheck build --graph=stdout < /tmp/changes' > ../quarelle-plan.json
if ($LASTEXITCODE) { throw 'План недостоверен. Выполните полный профиль' }
```

Для сравнения используйте тот же образ и полный профиль `ci`. После изменения базы или файлов пересоберите снимок и план. Ошибка, пустой диапазон или расхождение снимков делают план непригодным для отбора. B1 всегда сохраняет полный объём проверок. Если план пропустил обязательную задачу, оставьте её класс в полном режиме.

Локальный пилот для `feature-tree-lines` и `runtime-react` запускается отдельно. У каждой цели есть свой JSON в `tmp/test-local/<корень проекта>/results.json`. Результаты пилота не подмешиваются в общий отчёт. Состав текущего CI не меняется.

```powershell
docker compose -f tools/ci-linux/compose.yaml run --rm -v "${PWD}/tmp/test-local:/workspace/tmp/test-local" --entrypoint pnpm tests exec nx run-many -t test-local
```

## Общие цели Nx

| Команда на хосте           | Сервис Compose | Проверки                                                                                                                          |
| -------------------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run ci`              | tests          | Статика, пять пакетов, их стили, сайт, два Storybook, сверка каталогов, восемь шардов, сверка полноты и короткая проверка движков |
| `pnpm run prerelease`      | release        | Полная матрица движков, React 18 и проверка установки пакетов. Сборка пакетов входит в граф                                       |
| `pnpm run verify-release`  | release        | Оба набора вместе с одной сборкой каждого пакета                                                                                  |
| `pnpm run verify-coverage` | release        | Полная приёмка и три профиля Vitest с покрытием                                                                                   |

Для обычного прогона выберите первую команду. Для полной приёмки без измерения покрытия достаточно третьей. Для приёмки с покрытием выберите четвёртую. Каждая команда самостоятельна.

```sh
docker compose -f tools/ci-linux/compose.yaml run --build --rm tests ci
docker compose -f tools/ci-linux/compose.yaml run --build --rm release prerelease
docker compose -f tools/ci-linux/compose.yaml run --build --rm release verify-release
docker compose -f tools/ci-linux/compose.yaml run --build --rm release verify-coverage
```

Профиль `docker-verify-coverage` требует отчёты unit, integration и browser, а также оба режима Playwright. Цели измерения выполняются без кэша и параллельного запуска. В каталог диагностики копируются `coverage/` и `grid-e2e/`, включая доступные результаты при падениях. Откройте `index.html` и вкладку Code Coverage. Для Diff нужна история Git, которой в образе нет. Эту проверку выполняет GitHub Actions.

Сервис release добавляет в образ отдельный Node 22.12.0. Для запуска на хосте
передайте абсолютный путь к нему через `QUARELLE_MIN_NODE`. Предрелизные проверки
требуют сети для установки фикстур и зависимостей потребителя. Никакая из трёх
команд не выпускает версию. Паритет со свежими зависимостями TanStack выполняется
отдельно в одноразовой копии в GitHub Actions.

Для `prerelease` и `verify-release` по умолчанию одновременно работают две задачи Nx. Для последовательной диагностики задайте `QUARELLE_PARALLEL=1`. В предрелизе Vitest делит Firefox на две части, WebKit на пять, React 18 Chromium на две. В Docker части каждого движка запускаются последовательно, разные движки могут идти параллельно. В Actions одновременно работают до четырёх заданий матрицы. Эмуляция iPhone и Pixel выделена отдельно.

Вспомогательная цель `@quarelle/workspace:pre-react18-aux` проверяет SSR и touch. Она и обе браузерные части используют одну установку React 18 на граф Nx. Зависимости устанавливаются в `tools/react18` по lockfile фикстуры. Каждый браузерный контекст проверяет фактическую версию и `createRoot` на монтировании, обновлении и размонтировании. SSR сверяет версии React и React DOM. Старый `ReactDOM.render` выведен из матрицы по [решению владельца](../../docs/proposals/traceability.md).

Для просмотра графа без запуска проверок используйте
`pnpm exec nx run @quarelle/workspace:verify-release --graph=tmp/verify.json`.
Полный граф и распределение между исполнителями описаны в [плане графа](../../docs/research/quarelle-ci-nx-plan.md), причины — в [главе о выпуске](../../docs/handbook/how-we-release.md).

## Тесты приложений

Для проверки после обновления кода или зависимостей используйте `--build`.
Compose обновит образ перед запуском и переиспользует неизменившиеся слои.

```sh
docker compose -f tools/ci-linux/compose.yaml run --build --rm tests apps
```

Режим apps запускает ci-apps. Он собирает сайт с проверкой API, типов и тестами,
собирает два публичных Storybook, проверяет их индексы и
состав тестов Vitest. Браузерные тесты приложений входят в шарды.

Для проверки одного приложения укажите его имя в Nx.

```sh
docker compose -f tools/ci-linux/compose.yaml run --build --rm --entrypoint pnpm tests exec nx run @quarelle/docs:test
docker compose -f tools/ci-linux/compose.yaml run --build --rm --entrypoint pnpm tests exec nx run @quarelle/storybook-ui:test
docker compose -f tools/ci-linux/compose.yaml run --build --rm --entrypoint pnpm tests exec nx run @quarelle/storybook-grid:test
```

Для проверки историй в обеих темах запустите `test-stories`. Флаг
`--args` позволяет выбрать файл истории. Без него запускается весь каталог.

```sh
docker compose -f tools/ci-linux/compose.yaml run --build --rm --entrypoint pnpm tests exec nx run @quarelle/storybook-ui:test-stories --args=UI.Button.stories.tsx
docker compose -f tools/ci-linux/compose.yaml run --build --rm --entrypoint pnpm tests exec nx run @quarelle/storybook-grid:test-stories --args=DataGrid.Columns.FlexWidth.stories.tsx
```

Для совместных тестов используйте `@quarelle/storybook-tests:test`.
Для сверки состава файлов с общим прогоном без запуска браузеров используйте
`@quarelle/storybook-tests:check-tests`.

## Параллелизм и длительность

В `ci`, `prerelease`, `verify-release` и `verify-coverage` Nx по умолчанию выполняет до двух задач одновременно. Допустимы значения
`QUARELLE_PARALLEL` от 1 до 4. Для последовательной диагностики передайте
`docker compose -f tools/ci-linux/compose.yaml run --rm -e QUARELLE_PARALLEL=1 tests ci`.
Это общий предел графа. Вкладки одного браузерного набора остаются последовательными.

Nx запускает `check-storybooks` отдельно. Storybook при сравнении свойств компонентов
следит за каталогами проекта. Если в это время Astro создаёт страницы сайта,
Node 26.15.1 в Linux продолжает ждать событий в новых каталогах после завершения
сравнения. Тест CI1 проверяет изоляцию этой задачи.

Каждая полная приёмка получает свой каталог в томе `contrast-reports`. Его путь
выводится после `Test reports`. Файлы `timings-N-*.json` содержат длительности
этапов, импорта, подготовки, тестов и отдельных кейсов в миллисекундах.
Каждый шард содержит unit, integration, architecture, browser с touch и два этапа Storybook. В `*.plan.json` записано назначение
файлов. Короткая проверка браузеров, React 18, полные движки и эмуляция записывают
отдельные JSON. Сайт и поиск пишут `docs.json` и `header-search.json`. Репортёр сохраняет общий план Vitest до деления. Сверка объединяет фактические модули частей и отдельно проверяет каждое назначение из `*.plan.json`. В профиле `profile.json` остаются веса для восьми шардов.

Первый запуск в новом томе делит работу по количеству. После успеха графа и
проверки отчёта Docker атомарно обновляет `latest.json`. Следующая приёмка
в том же томе фиксирует его копию до запуска Nx. Отдельный проект Compose
создаёт свой том и начинает без истории весов. Профиль влияет только на
распределение найденных файлов. Подтверждённый состав тестов хранится отдельно.
В Actions используется отдельный профиль от успешной сверки на master. Задание
`shard-plan` закрепляет его на весь запуск. Для диагностики выделено семь дней, для итогового артефакта качества с [составом тестов](../../docs/testing/coverage.md#reviewed-composition) — 90 дней.

## Распределённый прогон обычного CI

Этот вариант заменяет tests ci, если нужны отдельные процессы. Сначала соберите
единый образ `docker compose -f tools/ci-linux/compose.yaml build tests`.
Режим checks объединяет ci-static и ci-packages. Режим engines запускает короткую
проверку движков. Для ручной серии задайте один уникальный QUARELLE_RUN_ID в окружении Compose для всех восьми шардов и сведения. Без него используется общий каталог manual. Ручная серия берёт стартовый профиль из репозитория.

Том `quarelle-ci-linux-checks-cache` хранит кэши Prettier, ESLint и TypeScript
между проектами Compose. После изменения lockfile или конфигурации проверок
создаётся новый каталог кэша. После переименования первый запуск заполнит новый том. Прежний том не удаляется. Отчёты шардов хранятся отдельно для каждого прогона.

```sh
docker compose -f tools/ci-linux/compose.yaml run --rm tests apps
docker compose -f tools/ci-linux/compose.yaml run --rm tests 1
docker compose -f tools/ci-linux/compose.yaml run --rm tests 2
docker compose -f tools/ci-linux/compose.yaml run --rm tests 3
docker compose -f tools/ci-linux/compose.yaml run --rm tests 4
docker compose -f tools/ci-linux/compose.yaml run --rm tests 5
docker compose -f tools/ci-linux/compose.yaml run --rm tests 6
docker compose -f tools/ci-linux/compose.yaml run --rm tests 7
docker compose -f tools/ci-linux/compose.yaml run --rm tests 8
docker compose -f tools/ci-linux/compose.yaml run --rm tests engines
docker compose -f tools/ci-linux/compose.yaml run --rm tests checks
```

После восьми успешных шардов сверьте назначения и результаты модулей. Сведение не запускает браузер.

```sh
docker compose -f tools/ci-linux/compose.yaml run --rm tests merge
```

[Распределение проверок и выборочное восстановление гайдов](../../docs/testing/coverage.md). Проверки контраста отложены.

### Переменные проверок

В prerelease путь к исполняемому файлу минимальной версии Node передаётся через `QUARELLE_MIN_NODE`.

### Производительность

`perf:compare` задаёт файл отчёта через `QUARELLE_PERF_RESULTS` и процент дополнительной
нагрузки через `QUARELLE_PERF_INJECT_PCT`. Для исторической ревизии в отдельном дереве
Git команда дополнительно передаёт `TESSERA_PERF_RESULTS` и `TESSERA_PERF_INJECT_PCT`
с теми же значениями. Это действует и для обеих сторон сравнения с `--same-revision`.
Для ревизий до ADR 0099 сохраняется чтение `performance-results/latest.json`.

Для полной perf-матрицы запустите тот же образ отдельно от других проверок.
Скопируйте отчёт в новый каталог, чтобы сохранить результаты предыдущего прогона.

```sh
docker compose -f tools/ci-linux/compose.yaml run --name quarelle-perf --entrypoint pnpm tests run perf
docker cp quarelle-perf:/workspace/performance-results ./performance-results/docker-perf
docker rm quarelle-perf
```

Для сборки отдельных Storybook замените `:test` на `:build` в командах Nx выше.
Для проверки обоих каталогов Storybook используйте `--entrypoint pnpm tests run build-storybook`,
для обеих сборок Chromatic — `--entrypoint pnpm tests run build-storybook:chromatic`. Для `perf:compare` и
`perf:selftest` нужна история Git. Образ содержит только исходники, поэтому для
этих двух команд подготовьте отдельную копию репозитория внутри контейнера.

GitHub Actions и Docker используют Ubuntu 24.04 и Node с точностью до патча.
При изменении `.nvmrc` обновите тег Node в Dockerfile, а при обновлении Playwright
в lockfile — тег его Ubuntu-образа. Согласованность версий проверяет CI4.
При ошибке скриншоты и вложения остаются в томе diagnostics в каталоге цели и контейнера. Для повторной попытки распределённого прогона создайте новый проект Compose и повторите все восемь шардов. Статические кэши используют общий том с блокировкой.

Том `nx-cache` содержит файлы локального кэша Nx. В новом контейнере одного тома недостаточно для восстановления. Если Nx сообщает [Unrecognized Cache Artifacts](https://nx.dev/docs/kb/unknown-local-cache), он не использует результаты без известных ему метаданных. Учитывайте только фактические попадания в кэш. Повтор в том же контейнере и запуск в новом измеряйте отдельно.

### Разбор результатов

Команда запуска печатает путь к index.html в томе /diagnostics. Скопируйте каталог отчёта из контейнера до удаления или подключите том diagnostics к другому контейнеру для чтения. Внутри лежат автономная страница, report.json и история. Для повторной сборки из уже сохранённых данных укажите выходной каталог и каталоги входных отчётов.

```sh
node tools/testing/quality-report.mjs tmp/quality node_modules/.cache/contrast-reports/$QUARELLE_RUN_ID tmp/grid-e2e
```

Для целей `ci`, `prerelease` и `verify-release` Docker сверяет отчёты с [профилем цели](../testing/quality-manifest.mjs). Если результат потерян или прерван, после сохранения отчёта контейнер возвращает ошибку. Адресные команды не требуют полного набора. Parity со свежей зависимостью запускается в GitHub Actions. [Измерения V8](../../docs/testing/coverage.md) в Docker запускаются отдельно.

Для адресной перепроверки сохраните отчёты Vitest в другой каталог через `QUARELLE_TIMING_DIR`, сохранив имя профиля. При сборке сводки добавьте последним аргументом `--rerun=путь/к/повтору`. Сводка сопоставляет только точное совпадение окружения, файла и имени. Повторный успех сохраняет первую ошибку в Retries и исходную запись в `previous`. Пропуск не закрывает сбой. Неоднозначные совпадения попадают в Issues. Такой отчёт не меняет статус исходного прогона CI.

Отдельный прогон приложения в подготовленном контейнере выполняет `pnpm exec nx run @quarelle/grid-e2e:e2e`. Для просмотра трассировки Playwright используйте `pnpm exec playwright show-trace путь/trace.zip`. Трассировки могут содержать введённые данные. Используйте синтетические записи и не публикуйте артефакты на сайте документации.

## Общий кэш сборок в CI

Nx Cloud передаёт между запусками CI готовые сборки пакетов и Storybook, если их входы не изменились. Тесты, сверка отчётов, проверки окружения и выпуск всегда выполняются заново.

- Кэш включается секретами репозитория `NX_CLOUD_WRITE_TOKEN` (чтение и запись) и `NX_CLOUD_READ_TOKEN` (только чтение). Без них, как и при недоступном Nx Cloud, CI собирает всё сам.
- Записывает только пуш в `master`. PR читает кэш, но не меняет его. PR из форка секретов не получает.
- Токен виден только шагам сборки. В `nx.json` идентификатор Nx Cloud не записан, поэтому локальные команды к нему не подключаются.
- В Nx Cloud уходят хэш задачи, файлы из `outputs` и вывод команды. Исходники попадают туда в составе карт исходников.

При добавлении файла вне `libs`, `packages` и `examples` в сборку проверьте, что он входит в `inputs` цели. Иначе CI возьмёт устаревшую сборку.
