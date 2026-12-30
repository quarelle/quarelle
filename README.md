<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/readme/banner-color-dark.svg">
  <img src="brand/readme/banner-color-light.svg" alt="Quarelle" width="100%">
</picture>

<h1>Quarelle</h1>

**Your table, your components, your rules.**

Customize the look and feel to suit your needs, choose how data is displayed and edited within cells, control the flexibility of your columns and rows, and integrate existing plugins or build your own. Quarelle handles the rest.

Free of charge. Dare to be different and start focusing on what truly matters — today.

## Overview

Quarelle is a table library for React built on TanStack Table. It provides ready-to-use table components with a built-in user interface and uses an extensible data model.

- **Compatibility.** Quarelle supports React 18 and 19 with `createRoot` or `hydrateRoot`. For React 18, [migrate from `ReactDOM.render`](docs/architecture/reactivity.md#react-compatibility).
- **Column and row virtualization.** With TanStack Virtual, the table renders only a portion of the data as you scroll.
- **Client-side or server-side data.** Work with local data right away or load data from the server in chunks.
- **Customizable behavior and appearance.** Choose which actions are available for columns, rows, and cells. Adjust sorting, order, visibility, and more.
- **Built-in UI kit.** Reuse and customize the ready-to-use components.

## Installation

The following command is for the planned npm release. Until then, use locally built packages.

```bash
npm install @quarelle/core @quarelle/plugins
```

## Basic usage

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

## Explore

Learn more about Quarelle in the [documentation](https://quarelle.github.io/).

## Try it yourself

Explore the full collection of [interactive Storybook examples](https://master--6ace36e34624f121dc46dd4d.chromatic.com/?globals=locale:en;theme:system).

## Use without limits

<table>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-data-loading-server-row-model--server-row-model-playground&amp;globals=locale:en;theme:system">Server-side row model</a></td>
    <td>Load and cache rows in blocks as you scroll, with support for server-side grouping.</td>
  </tr>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-rows-grouping--row-grouping-playground&amp;globals=locale:en;theme:system">Row grouping and aggregation</a></td>
    <td>Group rows by column values and calculate totals for each group.</td>
  </tr>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-cells-selection--cell-selection-range&amp;globals=locale:en;theme:system">Cell range selection and clipboard paste</a></td>
    <td>Select a rectangular range of cells and paste values into multiple cells at once.</td>
  </tr>
  <tr>
    <td><a href="https://master--6ace36e34624f121dc46dd4d.chromatic.com/?path=/story/tessera-datagrid-export--export-excel&amp;globals=locale:en;theme:system">Excel export</a></td>
    <td>Download table data as an Excel workbook (<code>.xlsx</code>).</td>
  </tr>
</table>

## Contributing

Found a bug or have an idea? Start with the [contributor guide](./CONTRIBUTING.md). The [handbook](./docs/handbook/README.md) explains why Quarelle works the way it does.

## Other languages

[Русский](./README.ru.md)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/mark/mark-color-dark-bg.svg">
    <img src="brand/mark/mark-color-light-bg.svg" alt="Quarelle" width="48" height="48">
  </picture>
</p>
