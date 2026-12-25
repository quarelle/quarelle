# Pinned rows

**In short:** a pinned row moves to the edge of the table and stays in sight while the rest scrolls. It is still the same row, counted once, and pinning changes only the view, never the data.

## The problem

Someone checks fifty offers against the two they like best. They need those two in sight while they scroll, so apps build their own panel above the table. That panel has its own columns, its own scrolling and an old copy of the data.

Keeping a row at the edge is easy. The questions come after that. Is the row still in the list? Does it count in the total? What happens when a filter hides it, or when it is on page three? And if the data is on a server, who says that the row still exists?

## What we decided and why

**The row moves, it isn't copied.** It leaves the list and stands at the top or the bottom, so nobody sees it twice. Totals, groups, "select all" and export still count it in its usual place. Selecting, editing and the row's actions work there too.

**A filter hides pinned rows by default.** They follow the same filter, search and page as the others, and return with them. This works like hidden columns: a pinned column that is hidden isn't shown either. When the pinned rows are the thing to compare with, `visibility: 'keep'` shows them always, in addition to the rows of the page.

**Pinning never moves rows between pages.** The page is chosen first, and only then the pinned row moves to the edge. Otherwise pinning a row on page one would pull a row over from page two, and the last page could end up empty.

**Five rows at most, unless the app says otherwise.** Pinned rows take space from the list, so each edge also gets no more than a third of the height and then scrolls by itself. Hidden pinned rows count too, because they will come back. When the limit is reached, the menu explains it and says how many of those rows are hidden now.

**You can always unpin.** The app can forbid pinning a row with `canPinRow`, and give a reason. It can't trap a row at the edge.

**Only rows without children can be pinned.** A pinned parent would take away the way to its children. If a pinned row gets children later, it returns to the list and a screen reader hears why.

**The server may say no.** `onRowPin` can return a promise. The row moves at once and shows that it is waiting. A refusal or a cancel puts it back in its old place, without touching what was pinned in the meantime.

**With server data, the app must supply the pinned rows.** Saved pins are only IDs, and their rows may not be loaded. So `getPinnedRows` is required with `serverRowModel`, and without it pinning stays off. The server answers in one of three ways: here is the row, the row exists but doesn't match the filter, or nothing. Nothing means that the row was deleted, and it is unpinned. If the request fails, the table shows an error with a retry, not the old values.

### What we rejected

- **A copy at the edge, with the original in the list,** as AG Grid does. People see the row twice and count it twice.
- **A copy that appears only when the original scrolls away.** The row would jump in and out of view.
- **Separate panels above and below the table.** Three areas would have to scroll sideways together, and they would tremble.
- **Unpinning the oldest row at the limit.** A row would disappear without anyone asking for it.
- **An "Unpin all" command.** To free one place, people would lose all of them.
- **Dragging a row to the edge to pin it.** The menu does that. Dragging changes only the order inside one edge, and only while the table isn't sorted.
- **Pinning in the undo history.** It is a view, not an edit.

## Rules

| Rule                                                                      | Checked by                                                                                         |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Pinning a row never moves other rows between pages                        | [Row engine tests](../../tests/integration/rowEngine.test.ts), RPN4                                |
| Totals, selection and export count a pinned row in its usual place        | [Row engine tests](../../tests/integration/rowEngine.test.ts), RPN6                                |
| Unpinning is never blocked by the limit, by `canPinRow` or by nested rows | [Pinning action tests](../../tests/integration/rowPinningActions.test.ts), RPN39                   |
| Old values are never shown as current after a failed request              | [Pinned row tests](../../apps/storybook-grid/stories/__tests__/visual/row-pinning.test.tsx), RPN30 |
| A table without the plugin has none of its code                           | The `check:tree-shaking` script                                                                    |
| A new feature says what it does with a pinned row, including a hidden one | Review                                                                                             |

## Behaviour

The [rows guide](../../apps/docs/src/content/docs/features/rows.mdx) shows how to turn pinning on. The tests for [the model and the server](../../tests/integration/rowPinning.dom.test.tsx), [the actions](../../tests/integration/rowPinningActions.test.ts) and [the screen](../../apps/storybook-grid/stories/__tests__/visual/row-pinning.test.tsx) hold the details.

---

_Replaces 0241._
