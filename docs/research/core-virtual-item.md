# Виртуализация в публичных типах core

Реализовано по [ADR 0462](../decisions/0462-core-virtualization-types.md). В [инвентаризации](core-public-types.md) осталось 159 имён.

## Где возникает зависимость

Проверен граф деклараций из `packages/core/dist/index.d.ts` после ADR 0461. Варианты ниже смоделированы последовательной подменой текста деклараций в памяти компилятора TypeScript. Проверялась достижимость модулей, без компиляции изменённых исходников.

| Вариант                                     | Какие декларации всё ещё импортируют internal/virtualizer из графа корня |
| ------------------------------------------- | ------------------------------------------------------------------------ |
| До ADR 0462                                 | gridCore, createSlots/types, pluginWrappers                              |
| Убрать экспорт VirtualItem                  | createSlots/types, pluginWrappers                                        |
| Дополнительно заменить тип колонки слота    | pluginWrappers                                                           |
| Дополнительно заменить тип строки в обёртке | Нет. Декларация virtual-core также исчезает из графа                     |

У [viewport](../../src/lib/core/scrollToRow/viewport.ts) остаётся отдельный внутренний вход через extensions. Он нужен для прокрутки. Проверка корневого API не должна запрещать реализацию виртуализации внутри пакета.

## Какие данные нужны

- [DataGridTable](../../src/lib/grid/DataGridTable.tsx) передаёт одинаковый контекст в bodyEndSlot и tableEndSlot. Встроенный [хвост загрузки](../../src/lib/plugins/infiniteScroll/InfiniteTail.tsx) вызывает renderSkeletonRows, [строка ошибки](../../src/lib/plugins/infiniteScroll/InfiniteErrorRow.tsx) берёт число колонок из leafColumns. Удалять virtualColumns из публичного слота рискованно. Сторонней строке может понадобиться выравнивание с отрисованными колонками.
- [Окно колонок](../../src/lib/core/virtualization/columnVirtualizer.ts) использует id колонки как ключ. Индекс относится к порядку leafColumns. [Диапазон](../../src/lib/core/virtualization/columnRangeExtractor.ts) учитывает запас за видимой областью, закрепление и активную колонку. Индексы могут идти с пропусками, start обозначает смещение в раскладке до закрепления.
- [Закреплённые строки](../../src/lib/plugins/rowPinningModel/BodyEdges.tsx) вручную создают объект движка, включая lane. [BodyRow](../../src/lib/grid/BodyRow.tsx) использует только index, start и size. [Body](../../src/lib/grid/Body.tsx) берёт ключ React из row.id.

## Сравнение

[AG Grid](https://www.ag-grid.com/javascript-data-grid/grid-api/#reference-columns-displayed-getAllDisplayedVirtualColumns) через getAllDisplayedVirtualColumns возвращает колонки, попавшие в отрисовку. [MUI X](https://mui.com/x/react-data-grid/state/#columns) даёт отдельные селекторы определений и координат видимых колонок. Видимость в модели и попадание в окно отрисовки — разные условия. [TanStack Table v8](https://tanstack.com/table/v8/docs/guide/virtualization) оставляет подключение виртуализации приложению. В нашей таблице она встроена. [VirtualItem](https://tanstack.com/virtual/latest/docs/api/virtual-item) описывает элемент движка, включая номер дорожки lane.

## Решение

1. Сохранить virtualColumns. Задать непосредственно в BodyEndComponentProps доступный только для чтения массив элементов с полями key, index, start, end, size. Сохранить тип ключа string | number | bigint для совместимости без преобразования. Для доступа к колонке использовать leafColumns[item.index]. Скрыть lane. Прямой тип элемента для приложения — `BodyEndComponentProps['virtualColumns'][number]`.
2. Для внутреннего renderRow в BodyEdgesProps, renderBodyRow и BodyRowProps использовать одну форму из index, start и size. Упростить создание закреплённых и липких строк. Сохранить повторное использование объекта при неизменной геометрии.
3. Убрать корневой реэкспорт. Передавать существующие объекты без копирования, сохранив ссылку на массив. Ограничение относится к TypeScript. В JavaScript дополнительные поля могут остаться. Код, читающий lane, изменяющий массив или требующий полный тип движка, потребует миграции.
4. В `pnpm run check:archives` проверяется граф файлов TypeScript для потребителя корня core в режимах nodenext и node20. В собранном пакете совпадений нет. При контрольном добавлении импорта VirtualItem в декларацию pluginWrappers в памяти проверка обнаружила четыре файла поставщика. Установка и объём JavaScript не являются целью изменения.
