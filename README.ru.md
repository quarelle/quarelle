<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/readme/banner-color-dark.svg">
  <img src="brand/readme/banner-color-light.svg" alt="Quarelle" width="100%">
</picture>

<h1>Quarelle</h1>

**Ваша таблица, ваши компоненты, ваши правила.**

Настройте внешний вид под себя, выберите, как показывать и править данные в ячейках, решите,
насколько гибкими будут колонки и строки, подключите готовые плагины или напишите свои. Остальное
Quarelle берёт на себя.

## Обзор

Quarelle — библиотека таблиц для React поверх TanStack Table. Она даёт готовую таблицу со
встроенным интерфейсом и расширяемой моделью данных.

- **Совместимость.** Quarelle поддерживает React 18 и 19 с `createRoot` или `hydrateRoot`. Для React 18 [перейдите с `ReactDOM.render`](docs/architecture/reactivity.md#react-compatibility).
- **Виртуализация строк и колонок.** Через TanStack Virtual таблица рисует только видимую часть
  данных.
- **Данные на клиенте или на сервере.** Работайте с локальными данными сразу или грузите их с
  сервера блоками.
- **Настраиваемое поведение и вид.** Выбирайте, какие действия доступны колонкам, строкам и
  ячейкам: сортировка, порядок, видимость и другое.
- **Встроенный UI-кит.** Используйте и настраивайте готовые компоненты.

## Установка

Команда ниже рассчитана на будущую публикацию в npm. До неё используйте локально собранные пакеты.

```bash
npm install @quarelle/core @quarelle/plugins
```

## Простое использование

```tsx
import { DataGrid, useCreateTable } from '@quarelle/core'
import { columnSizing, columnSorting } from '@quarelle/plugins'

const data = [
  { id: '1', name: 'Alice', age: 28 },
  { id: '2', name: 'Bob', age: 34 },
]

const columns = [
  { accessorKey: 'name', header: 'Name', enableSorting: true },
  { accessorKey: 'age', header: 'Age', enableSorting: true },
]

export function People() {
  const table = useCreateTable({
    columns,
    data,
    plugins: [columnSorting(), columnSizing()],
  })

  return <DataGrid table={table} height={400} />
}
```

## Исследуйте

Узнайте больше о Quarelle в [разделе документации](https://quarelle.github.io/ru/).

## Попробуйте сами

Все возможности — в [интерактивных историях Storybook](https://master--6ace36e34624f121dc46dd4d.chromatic.com/?globals=locale:ru;theme:system).

## Используйте без ограничений

<table>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-data-loading-server-row-model--server-row-model-playground&amp;globals=locale:ru;theme:system">Серверная модель строк</a></td>
    <td>Загружайте и кэшируйте строки блоками по мере прокрутки. Строки можно группировать на сервере.</td>
  </tr>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-rows-grouping--row-grouping-playground&amp;globals=locale:ru;theme:system">Группировка и агрегация строк</a></td>
    <td>Группируйте строки по значениям в колонках и рассчитывайте итоги для каждой группы.</td>
  </tr>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-cells-selection--cell-selection-range&amp;globals=locale:ru;theme:system">Выделение диапазона и вставка из буфера обмена</a></td>
    <td>Выделяйте прямоугольный диапазон и вставляйте значения сразу в несколько ячеек.</td>
  </tr>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-export--export-excel&amp;globals=locale:ru;theme:system">Экспорт в Excel</a></td>
    <td>Скачивайте данные таблицы в формате Excel (<code>.xlsx</code>).</td>
  </tr>
</table>

## Участвуйте в разработке

Нашли ошибку или есть идея? Начните с [руководства для контрибьюторов](./CONTRIBUTING.md) на английском языке. [Handbook](./docs/handbook/README.md) объясняет, почему Quarelle устроена именно так.

## Другие языки

[English](./README.md)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/mark/mark-color-dark-bg.svg">
    <img src="brand/mark/mark-color-light-bg.svg" alt="Quarelle" width="48" height="48">
  </picture>
</p>
