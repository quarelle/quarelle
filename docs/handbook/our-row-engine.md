# Our row engine

**In short:** the row engine turns your data into the list of rows on the screen. When something changes, it updates only the rows and steps involved. The result is always the same as building the list from scratch.

## The problem

Records pass through several steps before they become rows: filter and search, group, sort, expand, split into pages. TanStack Table runs these steps again after most changes, over all rows.

With a thousand rows nobody notices. With 100,000 sorted rows, changing one cell froze the page for about 0.2 seconds, and for almost a second on a slowed-down processor. People expect an answer within 0.1 seconds.

## What we decided and why

**One order of steps, in one engine.** The order never changes: filter and search, group, sort, expand, page. Each step receives the rows from the previous one, together with a list of what was added, removed, moved or replaced. The engine belongs to the core, but the steps come with their plugins. A table without grouping doesn't carry the grouping code.

**Work only on the change.** After an edit, sorting moves one row to its new place. Grouping updates the groups that the row left and joined. On the slowed-down processor, such an edit now takes about 40 milliseconds, even with a filter and groups turned on. The cost is more code of our own, and every shortcut has to be proved.

**Shortcuts must not change the answer.** Our tests run the same data through the engine and through TanStack's own steps, and compare the results. If more than a quarter of the rows changed or moved, we build everything again, because that is faster than looking for differences.

**A changed record must be a new object.** The engine compares objects, so it can skip 99,999 rows without reading them. If an app changes a record in place, the table keeps showing the old value. We can't detect this cheaply, so there is no warning. React has the same rule for state.

**The app owns the data.** `applyRowTransaction` adds, updates and removes rows, but it doesn't keep a private copy. It prepares the next array and passes it to `onDataChange`, and the app stores it. With two copies, new data from the app would silently erase the changes.

**A row is known by its ID, not its place.** Inserting a row above another one moves it, but selection, focus and an open editor stay with their row. For the same reason, a new row gets a permanent ID as soon as it is created, and the app should save it under that ID. A server with its own keys can keep them in a separate field.

**Answers that arrive together are shown together.** If someone opens five folders quickly, the answers that arrive before the next frame are added in one update. The new rows are highlighted for a moment, and a screen reader hears how many arrived. An answer may appear one frame later than it could.

**Other code can still ask TanStack's way.** `getRowModel` and similar methods return the usual result, which is built only when somebody asks for it. A result you already hold doesn't change later. Calling these methods on every render of a large table is expensive.

### What we rejected

- **A private copy of the data in the table,** as AG Grid does. It would work without `onDataChange`, but there would be two sources of truth.
- **A setting that turns fast updates on.** Everyone would have to learn about it, and the slow way would stay the default.
- **Renaming a new row when the server answers.** Selection, focus and highlights would all have to remember two IDs, and for a moment both rows could be visible.
- **Moving sorting and grouping to a background thread.** Sorting text there was slower on a normal computer than preparing the values once and reusing them. We chose the second.

## What we changed our mind about

- **Replacing TanStack's steps one by one.** They got faster, but our versions depended on details that TanStack doesn't promise. [Why TanStack, and where we left it](why-tanstack.md) tells that story.
- **Keeping `row.index` up to date.** We updated it in every row that moved, which changed rows that other code was already holding. Now the engine knows the position, and `row.index` keeps the value from when the row was created.
- **Stacking changes on top of the old list of rows.** Each update added a thin layer instead of copying. After eight updates, removing three rows took 1.6 seconds. We now keep one list and change it directly.
- **Trying every shortcut first.** When a server sent all records as new objects, the engine tried three shortcuts before giving up. Now it counts the new objects and stops early. This made such updates more than twice as fast.

## Rules

| Rule                                                                                        | Checked by                                                                                  |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| A partial update gives the same rows as a full build                                        | [Data change tests](../../tests/integration/dataChanges.dom.test.tsx), IU1 and IU5–IU8      |
| The engine gives the same rows as TanStack's own steps                                      | [Row engine tests](../../tests/integration/rowEngine.test.ts), EN2 and EN11                 |
| The engine doesn't import plugins                                                           | [Row engine tests](../../tests/integration/rowEngine.test.ts), EN1                          |
| A row that others can see is never rewritten, except for the fields TanStack itself changes | [Row engine tests](../../tests/integration/rowEngine.test.ts), EN3                          |
| Nobody uses `row.index` as the row's position                                               | [Row engine tests](../../tests/integration/rowEngine.test.ts), EN5                          |
| Our code reads rows from the engine, not through TanStack's methods                         | [Row source tests](../../tests/integration/rowSource.test.ts), SD2                          |
| Removed rows leave memory at once                                                           | [Memory test](../../apps/storybook-grid/stories/__tests__/memory/row-engine.test.tsx), EN26 |
| A new row keeps its ID after saving                                                         | [New row tests](../../tests/integration/newRowId.dom.test.tsx), NI1–NI3                     |
| A new shortcut comes with a test against a full build and a measurement                     | Review                                                                                      |

## Behaviour

[Row model](../architecture/row-model.md) describes the parts of the engine. [Core concepts](../../apps/docs/src/content/docs/getting-started/core-concepts.mdx) is the user guide for passing data. The tests for [rows that move](../../tests/integration/rowShifts.dom.test.tsx), [transactions](../../tests/integration/clientTransactions.dom.test.tsx) and [children loaded on demand](../../tests/integration/lazyChildren.dom.test.tsx) hold the details.

---

_Replaces 0056, 0064, 0066, 0067, 0068, 0069, 0070, 0072, 0181, 0194, 0199, 0200, 0212, 0235 and 0237._
