# Quarelle — архитектура

[Стандарт именования TypeScript и миграция типов](../decisions/0433-typescript-naming.md) определяют, когда использовать Table, Grid, DataGrid и название библиотеки.

`@quarelle/core` — это headless-first, plugin-driven таблица данных, построенная
поверх **TanStack Table v9** (модель таблицы), **TanStack Virtual** (виртуализация
строк/столбцов) и **dnd-kit** (drag & drop). Quarelle не форкает эти библиотеки —
она их компонует и расширяет, добавляя слой рендеринга на плагинах/слотах и
theme-agnostic UI на CSS-переменных. Гранулярная реактивность — штатная, на
**TanStack Store** v9 (`table.atoms`; собственный Pub-Sub снят при миграции с v8,
[ADR 0026](../decisions/0026-migrate-to-tanstack-v9.md)).

> Эта база знаний написана для **контрибьюторов**. Она отражает текущий
> исходный код (сверено с кодом, а не только с README). Там, где раздел описывает
> upstream-библиотеку, это концептуальное резюме, и оно помечено как таковое.

<a id="why-tessera-exists"></a>

## Зачем нужна Quarelle

Quarelle решает конкретный класс задач: **highload-таблицы со сложным, гибким
поведением**, которым нужно быть расширяемыми и быстрыми в множестве разных
сценариев. Существующие варианты для этого не подошли:

- **Современные React-киты для таблиц** (например, Material React Table) —
  поставляют стилизованный batteries-included UI, несовместимый с agnostic-целью.
- **AG Grid** — функционально мощный, но с неподходящей моделью лицензирования.
- **Гриды на canvas** — сильны в чистой производительности, но несоразмерно сложны
  в разработке.

Поэтому Quarelle была спроектирована с нуля вокруг четырёх приоритетов:

1. **Agnostic** — не привязана ни к одному приложению, дизайн-системе или бэкенду.
2. **Современное ядро** — построение на TanStack Table, а не на самодельной или
   canvas-модели.
3. **Производительность** — виртуализация и гранулярная реактивность как
   first-class-задачи.
4. **Расширяемость снаружи** — командам нужны были действительно разные вещи:
   рендерить свои кнопки в строки, менять поведение таблицы в ответ на внешнее
   состояние и компоновать сложные структуры внутри таблицы. Модель plugin + slot
   - `hooks` существует именно ради этого.

### Аудитория и охват

Quarelle нацелена на **любую систему, которой нужны сложные, гибкие табличные
интерфейсы** — highload-сценарии вроде CRM это пример такой системы, а не её
потолок. Гибкий, кастомизируемый
визуальный слой — явная цель (сегодня: theme-agnostic контракт на CSS-переменных;
см. документ о рендеринге).

### Non-goals

- **Не canvas-грид.** Путь DOM + виртуализация — это осознанный размен пиковой
  пропускной способности на управляемость разработки и расширяемость.
- **Не batteries-included стилизованный UI-кит.** Quarelle не поставляет
  runtime-библиотеку компонентов; она предоставляет механику и контракты
  переопределения, а финальный визуал оставляет на потребителя.

Проектные решения за этими выборами зафиксированы как ADR в
[`docs/decisions/`](../decisions/).

## Документы

[Пакеты Quarelle](packages.md) — состав, установка и бюджеты. [Стандарт структуры пакетов](package-ownership.md) — выбор владельца, требования к переиспользованию и ревью.

| Документ                                             | Охват                                                                                                 |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [upstream-foundations.md](upstream-foundations.md)   | Как работают TanStack Table / Virtual и dnd-kit и в какие точки расширения врезается Quarelle         |
| [table-assembly.md](table-assembly.md)               | `useCreateTable`: столбцы, разделение состояния, hooks, слоты, инъекция плагинов                      |
| [plugins-and-slots.md](plugins-and-slots.md)         | Жизненный цикл фичи (v9 `TableFeature`: `assign*Prototype`/`init*`), регистрация слотов, render-слоты |
| [reactivity.md](reactivity.md)                       | Реактивность: идентичность ссылки против гранулярных подписок TanStack Store (`table.atoms`)          |
| [rendering.md](rendering.md)                         | Пайплайн `DataGrid`: стек провайдеров, одна раскладка строк, отрисовка, состояния загрузки            |
| [virtualization.md](virtualization.md)               | Два виртуализатора, кастомные range extractors, filler-столбцы, динамическое измерение строк          |
| [dnd.md](dnd.md)                                     | DnD рендер-слоя: обёртки head/body, reorder столбцов и строк, overlay, collision/modifiers            |
| [theming-and-overrides.md](theming-and-overrides.md) | Контракты переопределения: `colorMode` → CSS-переменные, иконки, локализация                          |
| [ui-kit.md](ui-kit.md)                               | Как разрабатывать компоненты UI-кита: слой, токены, семейства, состояния, доступность, истории, тесты |

## Слои

Quarelle намеренно слоистая, чтобы **механика таблицы** и **бизнес-логика
потребителя** никогда не сливались в God object. Данные текут вниз; события текут
вверх через `hooks`; рендеринг управляется состоянием, плагинами и слотами.

```mermaid
flowchart TB
    subgraph consumer["Входы потребителя (стабильные ссылки)"]
        COLS["columns (TanStack column defs)"]
        DATA["data (массив строк)"]
        STATE["state + handlers"]
        HOOKS["hooks (бизнес-контракт)"]
        PLUGINS["plugins (фабрики: встроенные + кастомные, presence-based)"]
        OPTS["ядровые опции (skeleton / loading / footer) / icons / localization / colorMode"]
    end

    subgraph core["Ядро — useCreateTable()"]
        CC["useCreateColumns<br/>(инъекция сервисных столбцов по наличию плагина-владельца)"]
        CS["useCreateState<br/>(разделение core против external)"]
        CH["useCreateHooks"]
        CSL["useCreateSlots"]
        RT["useTable (TanStack v9)<br/>features = buildGridFeatures(commonFeature + активные, presence-based)<br/>ядровая row-модель включается автоматически"]
    end

    subgraph inst["Инстанс таблицы"]
        TI["table<br/>+ getHooks / getRenderSlots / setRenderSlot<br/>+ SDK-хелперы"]
    end

    subgraph render["Рендеринг — <DataGrid/>"]
        PROV["IconsProvider · LocalizationProvider<br/>FastScrollProvider"]
        VIRT["виртуализаторы строк + столбцов (TanStack Virtual)"]
        DND["DnD-обёртки (dnd-kit)"]
        UI["Head / Body / Footer → ячейки<br/>+ RenderSlot / FlexRender"]
    end

    COLS --> CC
    DATA --> RT
    STATE --> CS
    HOOKS --> CH
    PLUGINS --> RT
    OPTS --> RT
    CC --> RT
    CS --> RT
    CH --> RT
    CSL --> RT
    RT --> TI
    TI --> render
    PROV --> UI
    VIRT --> UI
    DND --> UI
```

### Слои кода и границы импортов

Реализация находится в libs. Направления импортов заданы в [ADR 0432](../decisions/0432-nx-source-projects.md), выбор владельца описывает [стандарт пакетов](package-ownership.md).

| Каталог          | Ответственность                                      |
| ---------------- | ---------------------------------------------------- |
| runtime          | React, DOM, вычисления и виртуализация               |
| ui               | Независимые модели, адаптеры и визуальные компоненты |
| grid/engine      | Сборка и состояние таблицы, контракты расширений     |
| grid/rendering   | DataGrid, представления и тема таблицы               |
| plugins          | Общие механизмы расширений по назначению             |
| plugins/features | Отдельные функции                                    |

Публичные входы расположены в packages. Проверки layerBoundaries, contractSnapshot и check:tree-shaking защищают границы. Известные нарушения — в базе
`tests/architecture/architecture.baseline.ts` с причиной, база только сокращается. Что в ней и
почему — [аудит 2026-10-31](../research/architecture-audit-2026-10-31.md).

## Порядок чтения

1. **upstream-foundations** — чтобы термины TanStack/dnd-kit ниже обрели смысл.
2. **table-assembly** — как собирается инстанс `table`.
3. **plugins-and-slots** — как фичи рендерятся в грид.
4. **reactivity** — как распространяются обновления (история про производительность).
5. **rendering** — как `DataGrid` всё это отрисовывает, а следом — механики
   рендер-слоя: **virtualization**, **dnd** и **theming-and-overrides**.

## Инварианты дизайна

- **Стабильные ссылки.** Смена идентичности `columns` и `data` пересоздаёт модель
  таблицы с нуля (поведение TanStack). Потребители обязаны мемоизировать входы.
- **`hooks` никогда не вызывают перерендер.** Бизнес-колбэки живут в `hooks`; их
  чтение ни на что не подписывается. Динамические значения, которые должны
  управлять рендерингом, живут в `state`.
- **Theme-agnostic.** Нет библиотеки компонентов в рантайме; темизация — это
  контракт на CSS-переменных, управляемый пропом `colorMode`. См. документ о
  рендеринге.
- **Плагины — это TanStack-фичи.** Плагин Quarelle строится на v9 `TableFeature`
  (`assign*Prototype`/`init*InstanceData`/`constructTableAPIs`/`getDefaultTableOptions`),
  доставляется записью `PluginEntry` (presence-based), а `commonFeature`
  добавляет общий сахар (`getHooks`/`getRenderSlots`/…). См. документ о плагинах.
- **Каждый плагин и компонент покрыт тестами — визуальными и перформанс.** Каждый
  плагин и UI-компонент поставляется с обоими видами тестов — по одному на
  требование спецификации, самовосстанавливающимися, названными по спецификации.
  См. [ADR 0009](../decisions/0009-test-coverage-visual-and-performance.md).
