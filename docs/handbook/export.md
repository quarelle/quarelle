# Export

**In short:** the person chooses which rows, which columns and which format, and the file follows that choice, not the state of the screen. If the table doesn't have all the rows, it says so or asks the app.

## The problem

"Export" looks like one button, but it hides questions. All rows, or only those that pass the filter? Does a collapsed group lose its rows? What about hidden columns? If the table decides in silence, people notice the missing rows after they have sent the file.

With server data there is one more trap: the table holds a small part of the rows, and a file made from it looks complete.

## What we decided and why

**Rows, columns and format are three separate choices.** The rows can be all, the current view, the page or the selected ones. The view means every page, with sorting and filters. A closed group doesn't remove its rows from the file. An app can limit the choices or offer ready sets.

**A file contains values, not the picture of a cell.** A price goes out as a number, even if the cell draws a coloured label. An app can change the value for the file.

**A CSV file is safe to open.** Text that starts like a formula, such as `=` or `+`, gets an apostrophe in front, because Excel could run it. The cost is one extra character in the file, and an app that needs exact text can turn this off.

**Excel files are ours, with no dependency.** The usual library is about a megabyte, and a table needs only a small part of it: typed cells, a header, widths and pinned columns. An app adds the format itself, and the code loads at the first export. The cost is that the correctness of the file is our job, so the tests open it with an independent reader.

**Dates keep the time that people see.** Excel has no time zones. The file contains the wall-clock time of the table's zone, so it matches the screen and the filters.

**The app makes the file when only the server has all the rows.** The table passes the choices to `onExport`. Without a server export, a table with server rows can load the rows of the view itself, up to 10,000. Above that it refuses and gives the reason, because a file with missing rows is worse than no file.

**A background thread for Excel is an option.** It keeps the page responsive while a large file is built, but it needs more memory and can take longer. If the browser blocks it, the export runs in the usual way.

### What we rejected

- **Exporting exactly what is on the screen.** The result would depend on the page and on closed groups, and nobody would see why.
- **A ready Excel library.** Too large for what we need.
- **WebAssembly.** In our measurements it was slower than JavaScript for the two operations we tried, because the data had to be copied.

## What we changed our mind about

- **A separate `server` option for export.** Two settings could disagree about where the data is. Now the table's data mode answers this for all plugins.
- **No toolbar, no export.** The plugin used to switch off with the toolbar. Now only the button goes away, and export from code still works.
- **The format was the last choice in the panel.** With Excel it became the first thing people look for, so now it is on top.
- **A failure flashed on the button.** The button isn't what failed, so the button carries no mark now.

## Rules

| Rule                                                                            | Checked by                                                                                                                 |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| A collapsed group doesn't remove rows from the file                             | [Export tests](../../tests/integration/export.test.ts), EX15                                                               |
| The file gets the value of the cell, not its drawing                            | [Export tests](../../tests/integration/export.test.ts), EX17                                                               |
| Text can't become a formula                                                     | [Export tests](../../tests/integration/export.test.ts), EX21, and [Excel tests](../../tests/integration/xlsx.test.ts), XL4 |
| An independent reader can open the Excel file                                   | [Excel tests](../../tests/integration/xlsx.test.ts), XL1                                                                   |
| Excel code loads only when someone exports                                      | [Lazy loading test](../../apps/storybook-grid/stories/__tests__/visual/export-xlsx-lazy.test.tsx), XL10                    |
| An export above the limit is refused, not cut                                   | [Server export tests](../../tests/integration/serverExport.dom.test.tsx), XV4                                              |
| A background thread gives the same file                                         | [Background export tests](../../apps/storybook-grid/stories/__tests__/visual/export-xlsx-worker.test.ts), XZ2              |
| A new export format adds no dependency to the table without a separate decision | Review                                                                                                                     |

## Behaviour

The [data guide](../../apps/docs/src/content/docs/features/data.mdx) shows how to add export. The tests for [the button and the panel](../../apps/storybook-grid/stories/__tests__/visual/export.test.tsx), [CSV](../../tests/integration/export.test.ts) and [Excel](../../tests/integration/xlsx.test.ts) hold the details. [Editing, drafts and undo](editing-drafts-and-undo.md) explains why unsaved changes don't reach the file.

---

_Replaces 0044, 0073, 0074 and 0236._
