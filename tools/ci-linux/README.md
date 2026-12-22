# Локальный CI на Linux

Создавайте отдельный проект Compose на каждый прогон. Все команды одного прогона
используют одинаковый `COMPOSE_PROJECT_NAME`. Запускайте их из корня репозитория.
Перед началом сверяйте файлы образа с будущим коммитом. Docker видит и новые файлы,
ещё не добавленные в Git. Изменения исходников требуют повторной сборки образа.

## Общие цели Nx

| Команда на хосте          | Сервис Compose | Проверки                                                                                                                |
| ------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `pnpm run ci`             | tests          | Статика, пять пакетов, их стили, сайт, два Storybook, сверка каталогов, четыре шарда, гайды и короткая проверка движков |
| `pnpm run prerelease`     | release        | Полная матрица движков, React 18 и проверка установки пакетов. Сборка пакетов входит в граф                             |
| `pnpm run verify-release` | release        | Оба набора вместе с одной сборкой каждого пакета                                                                        |

Для обычного прогона выберите первую команду. Для полной приёмки достаточно
третьей. Запускать все три по очереди не требуется.

```sh
docker compose -f tools/ci-linux/compose.yaml run --build --rm tests ci
docker compose -f tools/ci-linux/compose.yaml run --build --rm release prerelease
docker compose -f tools/ci-linux/compose.yaml run --build --rm release verify-release
```

Сервис release добавляет в образ отдельный Node 22.12.0. Для запуска на хосте
передайте абсолютный путь к нему через `QUARELLE_MIN_NODE`. Предрелизные проверки
требуют сети для установки фикстур и зависимостей потребителя. Никакая из трёх
команд не выпускает версию. Паритет со свежими зависимостями TanStack выполняется
отдельно в одноразовой копии в GitHub Actions.

Для просмотра графа без запуска проверок используйте
`pnpm exec nx run @quarelle/workspace:verify-release --graph=tmp/verify.json`.
Полный граф и распределение между исполнителями описаны в [ADR 0482](../../docs/decisions/0482-ci-docker-nx.md).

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

В `ci` и `verify-release` Nx выполняет до двух задач одновременно. Допустимы значения
`QUARELLE_PARALLEL` от 1 до 4. Для последовательной диагностики передайте
`docker compose -f tools/ci-linux/compose.yaml run --rm -e QUARELLE_PARALLEL=1 tests ci`.
Это общий предел графа. Вкладки одного браузерного набора остаются последовательными.

Каждая полная приёмка получает свой каталог в томе `contrast-reports`. Его путь
выводится после `Test reports`. Файлы `timings-N-*.json` содержат длительности
этапов, импорта, подготовки, тестов и отдельных кейсов в миллисекундах.
В `fresh-N.json` указано время по ID гайда. В `*.plan.json` записано назначение
файлов. Короткая проверка браузеров, React 18, полные движки и эмуляция записывают
отдельные JSON. В профиле `profile.json` остаются веса для четырёх шардов.

Первый запуск делит работу по количеству. После успешной приёмки Docker атомарно
обновляет `latest.json`. Следующая приёмка фиксирует его копию до запуска Nx.
В Actions используется отдельный профиль от успешной сверки на master. Задание
`shard-plan` закрепляет его на весь запуск. Артефакты хранятся семь дней.

## Распределённый прогон обычного CI

Этот вариант заменяет tests ci, если нужны отдельные процессы. Сначала соберите
единый образ `docker compose -f tools/ci-linux/compose.yaml build tests`.
Режим checks объединяет ci-static и ci-packages. Режим engines запускает короткую
проверку движков. Для ручной серии задайте один уникальный QUARELLE_RUN_ID в окружении Compose для всех четырёх шардов и сведения. Без него используется общий каталог manual. Ручная серия берёт стартовый профиль из репозитория.

Том `quarelle-ci-linux-checks-cache` хранит кэши Prettier, ESLint и TypeScript
между проектами Compose. После изменения lockfile или конфигурации проверок
создаётся новый каталог кэша. После переименования первый запуск заполнит новый том. Прежний том не удаляется. Отчёты гайдов хранятся отдельно для каждого прогона.

```sh
docker compose -f tools/ci-linux/compose.yaml run --rm tests apps
docker compose -f tools/ci-linux/compose.yaml run --rm tests 1
docker compose -f tools/ci-linux/compose.yaml run --rm tests 2
docker compose -f tools/ci-linux/compose.yaml run --rm tests 3
docker compose -f tools/ci-linux/compose.yaml run --rm tests 4
docker compose -f tools/ci-linux/compose.yaml run --rm tests engines
docker compose -f tools/ci-linux/compose.yaml run --rm tests checks
```

После успешного завершения всех четырёх шардов выполните общую сверку гайдов.
Для guide-fresh каждый ID назначается одному шарду по общему профилю. Общая сверка проверяет полноту охвата и отсутствие ошибок.

```sh
docker compose -f tools/ci-linux/compose.yaml run --rm tests guides merge
```

### Переменные проверок

CI и Docker задают `QUARELLE_SEPARATE_GUIDES=1`, когда проверки гайдов идут отдельно.
Временно выполняется только проверка guide-fresh с объединением четырёх отчётов. Проверки контраста отложены.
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
При ошибке скриншоты и вложения остаются в томе diagnostics в каталоге цели и контейнера. Для повторной попытки распределённого прогона создайте новый проект Compose и повторите все четыре шарда. Кэш Nx хранится в томе nx-cache этого проекта. Статические кэши используют общий том с блокировкой.

### Разбор результатов

Команда запуска печатает путь к index.html в томе /diagnostics. Скопируйте каталог отчёта из контейнера до удаления или подключите том diagnostics к другому контейнеру для чтения. Внутри лежат автономная страница, report.json и история. Для повторной сборки из уже сохранённых данных укажите выходной каталог и каталоги входных отчётов.

```sh
node tools/testing/quality-report.mjs tmp/quality node_modules/.cache/contrast-reports/$QUARELLE_RUN_ID tmp/grid-e2e
```

Для адресной перепроверки сохраните отчёты Vitest в другой каталог через `QUARELLE_TIMING_DIR`, сохранив имя профиля. При сборке сводки добавьте последним аргументом `--rerun=путь/к/повтору`. Сводка сопоставляет только точное совпадение окружения, файла и имени. Повторный успех сохраняет первую ошибку в Retries и исходную запись в `previous`. Пропуск не закрывает сбой. Неоднозначные совпадения попадают в Issues. Такой отчёт не меняет статус исходного прогона CI.

Отдельный прогон приложения в подготовленном контейнере выполняет `pnpm exec nx run @quarelle/grid-e2e:e2e`. Для просмотра трассировки Playwright используйте `pnpm exec playwright show-trace путь/trace.zip`. Трассировки могут содержать введённые данные. Используйте синтетические записи и не публикуйте артефакты на сайте документации.
