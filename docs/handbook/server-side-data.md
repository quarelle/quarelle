# Server-side data

**In short:** the server can sort, filter, group and split the rows into pages. The table shows progress, handles errors and ignores late answers. For very long lists it can also request rows by itself and keep only part of them in memory.

## The problem

A browser can't hold ten million records, so the server has to sort and filter them. Then every click becomes a request, and each app has to solve the same tasks: ignore an old answer that arrives late, show that something is loading, explain a failure, and undo the arrow on the column if sorting didn't happen.

There is also a less visible danger. If the table holds only a part of the records, "Select all" or "Export" can silently work on that part. People delete or send the result, believing it's complete.

## What we decided and why

**There are three ways to load rows.** They differ in who keeps the data and how people move through it.

| Way              | Who keeps the rows                   | Good for                                  |
| ---------------- | ------------------------------------ | ----------------------------------------- |
| Pages            | The app keeps one page               | Results that people read page by page     |
| `infiniteScroll` | The app adds more rows at the end    | Lists that people read from the top       |
| `serverRowModel` | The table keeps recently used blocks | Very long lists, with a jump to any place |

**Where each operation runs is set in one place.** `dataMode` says whether sorting, filtering, search, paging and export run in the browser or on the server. You can mix them, for example to filter on the server and search in the browser. If the browser then works on only some of the rows, the table warns the developer.

**A returned promise is enough.** When a handler returns a promise, the table shows progress until it settles. A new action cancels the previous one through `signal`, and the late answer is ignored. The app doesn't need its own request counter or loading flag.

**After a failure, the controls show the truth.** Sorting and the page number go back to what the rows really show. Search text stays, so nobody has to type it again. A message gives the reason and offers to try again.

**Rows arrive in blocks.** With `serverRowModel`, the table asks for 100 rows at a time, and only for the blocks near the screen. It sends no more than two requests at once and none during very fast scrolling. It keeps up to 100 blocks and drops the ones that were used longest ago. The block with the active cell or an open editor always stays. The cost is that going back to a dropped block means a new request.

**Old rows stay until new ones arrive.** After a change of sorting or filters, an empty screen would lose the reader's place. If one block fails, only that block shows an error with a retry button.

**A choice is described, not listed.** "Select all" over a million rows is stored as "everything except these". A selected group is stored by its values, such as country and city. The server decides which records that means, so this part is work for the app's developers.

**An incomplete result is never presented as complete.** Copying and exporting load the missing rows first. If there are more than 10,000, the table refuses and explains why, instead of making a shorter file. "Select this page" also waits until the whole page is there.

**Live changes don't need a reload.** `applyRowTransaction` adds, updates and removes rows in place. If the app doesn't know where a new row belongs, the table asks the server again, because only the server knows the order.

**You drop a row only between rows you can see.** Places that haven't loaded don't accept a drop. When the server sorts or filters the list, dragging is off, because the order isn't the user's to change.

### What we rejected

- **One switch for the whole table,** as in AG Grid. It would rule out mixing server filters with search in the browser.
- **Keeping every loaded block.** Memory would grow for as long as someone scrolls.
- **Exporting only the loaded rows.** The file would depend on how far someone had scrolled.
- **Blocking the controls during a request.** A slow server would stop people from working.
- **Putting a new row at the end when its place is unknown.** In a sorted list it would stand in the wrong place.

## What we changed our mind about

- **"The app always owns the data."** This was a principle, and we refused a loader inside the table because of it. It didn't survive lists of millions of rows. The principle still holds everywhere except `serverRowModel`.
- **A `server` setting in every plugin.** Five plugins had their own, and filters and search silently shared one. `dataMode` replaced them.
- **Progress on the button that was clicked.** Lights and error marks filled the header. Now there is one signal under the header and one message.
- **Turning features off in server mode.** Paging, dragging, cell selection, copying and grouping didn't work with `serverRowModel` at first. We added them one by one. The remaining differences from local data are listed in a test.
- **"Select this page" that selected everything.** We had copied a limit that no longer existed. An action could touch rows nobody had seen.

## Rules

| Rule                                                                   | Checked by                                                                                             |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| A late answer never replaces newer data                                | [Server row model tests](../../tests/integration/serverRowModel.test.ts), SD8                          |
| No more than two block requests run at once                            | [Server row model tests](../../tests/integration/serverRowModel.test.ts), SD7                          |
| The block with the active cell or an open editor isn't dropped         | [Server row model tests](../../tests/integration/serverRowModel.dom.test.tsx), SD9                     |
| After a failure, sorting and paging return to the last confirmed state | [Server action tests](../../apps/storybook-grid/stories/__tests__/visual/server-actions.test.tsx), SA7 |
| A new sort, filter or search asks the server for the first page        | [Server action tests](../../tests/integration/serverActions.dom.test.tsx)                              |
| Search text survives a failure                                         | [Server action tests](../../apps/storybook-grid/stories/__tests__/visual/server-actions.test.tsx), SA9 |
| The table warns when the browser processes only part of the rows       | [Data mode tests](../../tests/integration/dataMode.dom.test.tsx), MD5                                  |
| Export above the limit is refused, never cut short                     | [Server export tests](../../tests/integration/serverExport.dom.test.tsx), XV4 and XV5                  |
| Differences between local and server data are listed with a reason     | [Parity test](../../tests/integration/modelParity.test.ts)                                             |
| A new feature says what it does with rows that haven't loaded          | Review                                                                                                 |

## Behaviour

The [guide to large tables and server data](../../apps/docs/src/content/docs/data/server.mdx) shows how an app loads pages, an endless list or blocks. Other guides explain [client-side and server-side data](../../apps/docs/src/content/docs/features/data.mdx), [paging](../../apps/docs/src/content/docs/data/pagination.mdx) and [loading and errors](../../apps/docs/src/content/docs/data/loading.mdx). [Data loading](../architecture/data-loading.md) describes the mechanism. The tests for [the server row model](../../apps/storybook-grid/stories/__tests__/visual/server-row-model.test.tsx), [grouping](../../apps/storybook-grid/stories/__tests__/visual/server-grouping.test.tsx) and [transactions](../../tests/integration/serverTransactions.dom.test.tsx) hold the details.

---

_Replaces 0081, 0116, 0138, 0144, 0146, 0148, 0157, 0158, 0159, 0169, 0188, 0189, 0190, 0192 and 0228._
