# Grouping, trees and totals

**In short:** a tree comes with the data, and groups are made from flat rows on the spot. Both use the same rows, keys and checkboxes. A total never pretends to be complete when some rows haven't loaded.

## The problem

A department has teams, and a team has people. An order list has no levels at all, but someone wants to see it by country and then by customer. On the screen both look alike: rows that open and close.

The hard part is meaning. Does choosing a department choose its people? If a manager has sales of their own, does the total count them? If a branch hasn't loaded yet, what number should stand in the footer? A wrong guess here looks like a correct answer.

## What we decided and why

**Tree and groups share one mechanism for opening rows.** One saved state says which rows are open, for a tree, for groups and for server data. New data doesn't close what someone opened. The two aren't the same, though: records in a tree are real, while a group row exists only while the grouping is on.

**A tree can be shown without buttons.** `rowExpandingModel` shows nested rows as the app sets them. `rowExpanding` adds a column with a toggle. Some tables need a report that is always open, and shouldn't carry controls that do nothing.

**Grouping doesn't move the column.** The grouped column stays where it was, so the table doesn't rearrange itself after one click.

**Children can load on demand.** `loadChildren` is called when a row opens. The table keeps the last answer: opening the row again shows it at once and asks for a fresh one in the background. How long an answer stays fresh is a business question, so caching belongs to the app. After a failure without saved children, the row closes and the reason is announced.

**Choosing a group chooses its rows.** The checkbox of a group acts on the rows that pass the filter, and the selection stores only real records. That is why it survives when the grouping changes. In a tree, the app decides: only the top level, a parent together with everything under it, or each row for itself with `subRows: 'self'`.

**The developer says what a tree total means.** Usually a parent's number already includes its children, so only the top level is added up. When parents have values of their own, `aggregationScope: 'all'` adds every row, including those in closed branches. If children load on demand, such a total stays empty until the app supplies it through `totals`. A sum of what happens to be loaded would look real.

**People can change the function.** With `columnAggregation`, someone can switch from a sum to an average in the column menu. The same choice applies to the footer and to the group rows. The name of the function stands next to the total, where the number is read.

**Dragging a row to another group changes its value.** Moving a task to another person's group is a common way to reassign it. The app writes the value, because the data is the app's. Until it answers, the row already stands in the new group, and after a refusal it returns. A closed group opens if the row is held over it for half a second.

**A pinned row moves, it isn't copied.** `rowPinning` keeps a few rows at the top or bottom for comparison, five by default. The row leaves the list, so it is never seen twice. Totals, the selection and export still count it in its usual place. By default a filter hides pinned rows like any others, and they return with it. Only rows without children can be pinned, otherwise the way to the children would disappear.

**Screen readers hear the true position.** On page two, the first row is "26 of 1,000", not "1 of 25". If the size isn't known, the table says so instead of giving a number that keeps growing.

### What we rejected

- **Loaded children inside the app's own data.** Every app would have to insert them into its tree by hand, and the table wouldn't know about empty answers or failures.
- **A placeholder row under a parent that is loading.** Paging, selection, export and keyboard navigation would all have to skip it.
- **A total that grows while branches load.** It would be wrong all that time, with nothing to show it.
- **Writing the new group's value for the app,** as AG Grid does. The table can't know how to write into a calculated column.
- **The function name in the column header.** It belongs next to the number.
- **A copy of the pinned row that appears when the original scrolls away.** The row would jump in and out of view.

## What we changed our mind about

- **Straight vertical lines in a tree.** They were faint, and didn't show where a branch ends. We had rejected corners as too expensive, then found a way to work them out in one pass. Now each branch ends with a rounded turn.
- **Grouping switched off selection and dragging.** We thought group rows were too artificial for that. But the records under them are real, and people lost their selection each time they grouped.
- **A constant name on the toggle.** We chose "Toggle row" so that screen readers wouldn't hear the state twice. Then people who read the tooltip couldn't tell what a click would do. It is "Expand row" or "Collapse row" again.
- **Position counted within a page.** The row number ran through all pages, but the position in the tree started again on each one.

## Rules

| Rule                                                                | Checked by                                                                                                  |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| A late answer for children is ignored                               | [Lazy children tests](../../tests/integration/lazyChildren.dom.test.tsx), RE26                              |
| At most two automatic requests for children run at once             | [Lazy children tests](../../apps/storybook-grid/stories/__tests__/visual/row-expanding-lazy.test.tsx), RE76 |
| The selection holds only records, never group rows                  | [Group selection tests](../../tests/integration/clientGroupSelection.dom.test.tsx), CG4                     |
| Changing the grouping keeps the selection                           | [Group selection tests](../../tests/integration/clientGroupSelection.dom.test.tsx), CG5                     |
| No total for all levels while children load on demand               | [Total scope tests](../../tests/integration/aggregationScope.dom.test.tsx), AG6                             |
| The footer and the group rows use the same function                 | [Column summary tests](../../tests/integration/columnAggregation.dom.test.tsx), SU2                         |
| Pinning a row never moves other rows between pages                  | [Row engine tests](../../tests/integration/rowEngine.test.ts), RPN4                                         |
| Positions of top-level rows run through all pages                   | [Tree position tests](../../tests/integration/treeAria.dom.test.tsx), SZ1 and SZ3                           |
| A new feature says what it does with group rows and closed branches | Review                                                                                                      |

## Behaviour

The [rows guide](../../apps/docs/src/content/docs/features/rows.mdx) shows how to turn these plugins on. The tests for [expanding](../../apps/storybook-grid/stories/__tests__/visual/row-expanding.test.tsx), [grouping](../../apps/storybook-grid/stories/__tests__/visual/row-grouping.test.tsx), [tree lines](../../apps/storybook-grid/stories/__tests__/visual/row-expanding-tree-lines.test.tsx), [moving between groups](../../apps/storybook-grid/stories/__tests__/visual/row-group-move.test.tsx) and [pinned rows](../../tests/integration/rowPinningActions.test.ts) hold the details. Not every pinned-row requirement has a test yet.

---

_Replaces 0015, 0016, 0054, 0058, 0102, 0109, 0119, 0162, 0185, 0186, 0226, 0229, 0230 and 0241._
