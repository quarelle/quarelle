# Selection and clipboard

**In short:** people choose rows to act on them, and cells to copy them. "Select all" has one clear meaning, and copied values stay exact when they return to the table.

## The problem

"Select all" sounds clear until there is a filter, several pages or a server. Does it mean this page, everything that matches, or everything that exists? A person who then presses "Delete" needs to know.

Copying has its own trap. A cell shows `$1,234.50`, while the value is `1234.4987`. Excel wants something it can read, a person wants what they saw, and another table wants the exact number.

## What we decided and why

**Rows and cells are chosen separately.** Checkboxes choose records, for example to delete or export them. A cell range works as in a spreadsheet: drag, Shift+click, or Ctrl+click for one more range. They are two plugins, and a table can use either.

**"Select all" means everything that passes the filters, on all pages.** This is the default of `selectAll`. An app can narrow it to the current page or widen it to all records, including the hidden ones. The checkbox in the header always shows the state of that same set.

**When the server has the rows, "all" is stored as "all except these".** The table can't list records it has never seen. The checkboxes still work, and clearing one adds an exception. The counter subtracts the exceptions from the total. If the filter changes, "all except" applies to the new result, so an app should show the count before a dangerous action. With local data, the chosen rows are fixed at the moment of the click.

**An app can lock rows, and the lock is for people.** Locked rows have a disabled checkbox, and every bulk choice skips them. The app itself can still select one, for example to show a choice that was made earlier. With server data, "all except" doesn't list locked rows, because the table hasn't seen them all. The server applies the same rule.

**A cell range has the same form everywhere.** It stores the positions of its corners, and the row IDs where they are known. An app reads it in one way, with local or server data. With local data, sorting moves the range together with its corner rows, and new data doesn't clear it. A new server query does.

**A range can be corrected.** The active range has a small square in its corner that changes its size. After a touch, there are two circles in opposite corners instead, because otherwise a finger could not select a range at all: moving it scrolls the table. The last input decides which handles appear, so a laptop with a touch screen gets the right ones.

**Copying writes three versions at once.** Plain text and an HTML table contain what people see, for Excel, Google Sheets or a letter. The third version, in our own format, keeps the exact values with their types, currency and units, so that pasting into another Quarelle table loses nothing.

**The exact value also travels in the HTML.** The paste command in a menu can't always read our own format. So the HTML table carries exact numbers and dates in hidden attributes. When pasting, the table checks that they match the visible text, and uses the text if they don't.

**Service columns are never part of a range.** Checkboxes and action buttons aren't data. An app can exclude more cells, but it can't include these.

### What we rejected

- **A cell range stored only by position.** After sorting, the frame would stand still while other rows moved under it.
- **Clearing the range after sorting local data.** It would be simpler, but people lose their place.
- **Loading all rows to select them.** "All except" says the same without a single request.
- **Copying only the exact values.** A pasted table would show `1234.4987` where the person saw `$1,234.50`.

## What we changed our mind about

- **The header checkbox chose only the page.** The same checkbox meant one page with local data, and the whole list with `serverRowModel`. Now the meaning is a setting, with one default.
- **A lock for "everything is selected".** The app raised a flag, and all checkboxes were disabled. It was impossible to select everything but one row. "All except" replaced it.
- **Two kinds of range.** Local data stored row IDs and server data stored positions, so apps needed two branches of code.
- **Copying raw values as text.** Dates and options arrived in Excel as `String(value)`. The text now follows the format of the column.
- **An app's rule for cells replaced ours.** A condition such as "not the Age column" made action buttons selectable by accident. It now only narrows the choice.

## Rules

| Rule                                                         | Checked by                                                                                                     |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| "Select all" doesn't choose rows hidden by search by default | [Select-all tests](../../apps/storybook-grid/stories/__tests__/visual/select-all-scope.test.tsx), SE2          |
| "All except" never loads rows                                | [Server select-all tests](../../apps/storybook-grid/stories/__tests__/visual/select-all-server.test.tsx), SE6  |
| The counter and the spoken message give the same number      | [Server select-all tests](../../apps/storybook-grid/stories/__tests__/visual/select-all-server.test.tsx), SE14 |
| A range has one form in every data mode                      | [Range tests](../../tests/integration/unifiedRange.dom.test.tsx), UR1 and UR6                                  |
| Bulk choices skip locked rows                                | [Locked row tests](../../tests/integration/canSelectRow.dom.test.tsx)                                          |
| Service columns are never selected                           | [Cell selection tests](../../tests/integration/cellSelection.test.ts), CRS24                                   |
| Every handle has a press area of at least 24×24              | [Range handle tests](../../apps/storybook-grid/stories/__tests__/visual/cell-range-handle.test.tsx), HN8       |
| Hidden values in HTML are used only if they match the text   | [Paste tests](../../tests/integration/cellWrites.dom.test.tsx), QCH2 and QCH5                                  |
| An app keeps secret values out of cells that people can copy | Review: rounding a number on the screen doesn't hide it from the clipboard                                     |

## Behaviour

The [selection and paste guide](../../apps/docs/src/content/docs/data/selection.mdx) shows how to choose the scope of "Select all", act on selected rows and change what is pasted. The tests for [rows](../../apps/storybook-grid/stories/__tests__/visual/row-selection.test.tsx), [cells](../../apps/storybook-grid/stories/__tests__/visual/cell-selection.test.tsx) and [paste](../../apps/storybook-grid/stories/__tests__/visual/paste.test.tsx) hold the details. [Server-side data](server-side-data.md) describes the limit on copying rows that haven't loaded, and [Grouping, trees and totals](grouping-trees-and-totals.md) describes choosing groups.

---

_Replaces 0014, 0029, 0179, 0180, 0198 and 0436._
