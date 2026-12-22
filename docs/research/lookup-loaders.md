# Загрузка справочника в редакторе и фильтре

Реализовано по [ADR 0463](../decisions/0463-lookup-loader-boundary.md).

## Как работает колонка

[ADR 0402](../decisions/0402-column-lookup.md) оставляет приложению один источник. Укажите статический массив lookup.options или функцию lookup.loadOptions. Для разных запросов можно вызвать два сервиса из одной функции.

```ts
import type { ColumnLookup, ColumnOption } from '@tessera-grid/core'

type Order = { warehouseId: string }
type City = ColumnOption<string>

declare function citiesInOrders(
  query: string,
  signal: AbortSignal,
): Promise<readonly City[]>
declare function deliveryCities(
  warehouseId: string,
  query: string,
  signal: AbortSignal,
): Promise<readonly City[]>

const lookup = {
  loadOptions(query, context) {
    if (context.kind === 'filter') return citiesInOrders(query, context.signal)
    return deliveryCities(context.row.warehouseId, query, context.signal)
  },
} satisfies ColumnLookup<Order, City, string>
```

Фильтр ищет города в заказах, включая города, куда доставка уже недоступна. Редактор показывает допустимые направления для склада текущего заказа. Запрос вариантов фильтра отделён от запроса строк таблицы при применении условия.

## Почему у загрузчиков разные типы

1. [ColumnLookup](../../src/lib/core/columnOptions.ts) принимает query и LookupContext. Обе ветви получают AbortSignal. Только edit получает исходную строку. Результат допускает массив только для чтения и записи объектного справочника.
2. [initLookup](../../src/lib/core/lookup.ts) подставляет kind и строку, преобразует записи в ColumnOption и сохраняет адаптеры для колонки. Оба адаптера имеют внутренний тип NormalizedOptionsLoader с аргументами query и { signal }. Приложение не задаёт их отдельно.
3. [Модель фильтра](../../src/lib/plugins/columnFilteringModel/conditions.ts) вычисляет ColumnFilterDef. [Панель](../../src/lib/plugins/columnFiltering/OptionFilterPanel.tsx) получает из него загрузчик и сохраняет выбранные значения вне выдачи. [Редактор](../../src/lib/plugins/cellEditing/OptionEditors.tsx) привязывает загрузчик к row.original и проверяет доступность вариантов.
4. [Общий хук](../../src/lib/shared/options/useLoadedOptions.ts) отменяет запросы, отбрасывает запоздалые ответы и даёт повтор. [Кэш подписей](../../src/lib/core/columnOptions.ts) общий для обоих потребителей в рамках колонки и источника. Один ключ должен обозначать одну сущность с согласованной подписью. Для разных пространств ключей два независимых загрузчика сами по себе проблему не решат.

## Сравнение

| Библиотека                                                                                                                                       | Источник вариантов                                                                                                                                                    | Границы сравнения                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [MUI X](https://mui.com/x/react-data-grid/recipes-editing/#linked-fields)                                                                        | Одна функция valueOptions. При фильтрации строка отсутствует.                                                                                                         | Пример синхронный. Сравнимо разделение по контексту.                            |
| [AG Grid](https://www.ag-grid.com/javascript-data-grid/provided-cell-editors-rich-select-async/)                                                 | Rich Select получает values или valuesPage. [Set Filter](https://www.ag-grid.com/javascript-data-grid/filter-set-filter-list/) отдельно получает filterParams.values. | Независимые источники и протоколы, включая постраничную загрузку редактора.     |
| [DevExtreme](https://js.devexpress.com/React/Documentation/ApiReference/UI_Components/dxDataGrid/Configuration/columns/headerFilter/#dataSource) | Для фильтра заголовка можно изменить сформированный источник или заменить его.                                                                                        | Полезно, если фильтр представляет группы условий, отличные от значений колонки. |

## Миграция

Если функция объявлена отдельно, замените импорт LoadOptions типом из определения колонки. Параметры Row и Option должны соответствовать данным вашего приложения.

```ts
type CityLoader = NonNullable<ColumnLookup<Order, City, string>['loadOptions']>
```

В примере выше типы параметров выводятся из `satisfies ColumnLookup<Order, City, string>`. Для колонки с объектами передавайте в качестве Option исходную запись. Адаптер сам получит её ключ и подпись.

Вместо ColumnFilterDef из plugins используйте ColumnFilterType для названия вида фильтра или ColumnFilterValue для значения условия. Конфигурацию панели вычисляет плагин. Второй загрузчик для неё передавать не нужно.

Внутренний NormalizedOptionsLoader доступен пакетам через core/internal/extensions. Проверка архивов защищает границы публичных входов, типы контекста и взаимоисключение источников. Браузерные тесты SF12 и ED8 проверяют фактические аргументы запроса.
