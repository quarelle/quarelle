# Sorting

**In short:** a click on a header sorts the rows, and a third click brings the original order back. People can sort by several columns, and the header always shows which ones and in what order.

## The problem

Sorting looks like a solved task: click the header, compare the values. The difficulties are around it. What happens to empty cells? How does someone sort by country and then by total? How do they do it on a phone, where there is no Shift key? How does a person who can't see the arrow learn what is sorted?

## What we decided and why

**TanStack keeps the sorting state, and we add everything people see.** TanStack Table already had a tested model for one or several columns. The button, menu items, keys, labels and server requests are ours. An app can also use the model alone, through `columnSortingModel`, and build its own controls.

**A click moves through three steps: descending, ascending, off.** Descending comes first, so one click shows the largest amounts or the newest dates. The third step restores the original order. An app that always needs some order can remove it with `removal: false`.

**The button names the next action.** The icon shows the current direction, and the tooltip says what the next click will do. On a column that isn't sorted, the button appears when the pointer is over the header. On a sorted column it always stays, so the order is visible at a glance.

**Shift adds a column.** A plain click replaces the sorting, and Shift+click adds one more level. When two or more columns are sorted, each button shows its number. The app can limit the number of columns. The oldest one then gives way to the new one.

**No action depends on Shift alone.** Touch screens have no such key, so the column menu has an "Add to sorting" item. Enter on a header does the same as a click, and Shift+Enter adds a level.

**Empty cells go last in both directions.** Someone who sorts by date wants to see dates, not a page of blanks.

**Direction and priority are also spoken.** `aria-sort` on the header tells a screen reader the direction. It can't express priority, so the position, such as "Sort priority 2 of 3", is part of the button's label.

**The server can sort instead.** The table then keeps the rows in the order it receives them, but the buttons work in the same way. `onToggleColumnSort` reports the changed column, and the `sorting` state holds the full list. [Server-side data](server-side-data.md) explains waiting and failures.

What counts as larger depends on the type of the column, as described in [Columns and data types](columns-and-data-types.md). [Our row engine](our-row-engine.md) explains why sorting 100,000 rows doesn't start from zero after each edit.

### What we rejected

- **Our own sorting state.** Two sources of truth would drift apart, and TanStack's model already did what we needed.
- **A separate button that clears the sorting.** It would take space in every header for something the third click and the menu already do.

## What we changed our mind about

- **Sorting by several columns only with Shift.** We first left touch users with one column, unless the app set its own gesture. The menu item came later, when we decided that [every feature must work by touch](../decisions/0231-touch-for-every-feature.md).
- **One plugin for everything.** The model and the buttons were one plugin. We split them, so an app with its own controls doesn't load ours.
- **A separate list of sorted columns in the toolbar.** It is now a section of the Settings panel, next to filters and grouping.

## Rules

| Rule                                                         | Checked by                                                                                                                              |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| A sorted column shows its state without hovering             | [Sorting tests](../../apps/storybook-grid/stories/__tests__/visual/column-sorting.test.tsx), CS6                                        |
| The tooltip describes the next action, not the current state | [Sorting tests](../../apps/storybook-grid/stories/__tests__/visual/column-sorting.test.tsx), CS7                                        |
| Direction and priority are available to screen readers       | [Sorting tests](../../apps/storybook-grid/stories/__tests__/visual/column-sorting.test.tsx), CS14 and CS22                              |
| In server mode the table doesn't move rows                   | [Sorting tests](../../apps/storybook-grid/stories/__tests__/visual/column-sorting.test.tsx), CS13 and CS23                              |
| Several columns can be sorted without a keyboard             | [Touch tests](../../apps/storybook-grid/stories/__tests__/visual/touch.test.tsx), TV8                                                   |
| Empty values go last in both directions                      | [Data type](../../tests/integration/dataTypes.test.ts), DT10, and [option](../../tests/integration/optionLabelSort.test.ts), OS6, tests |

## Behaviour

The [sorting guide](../../apps/docs/src/content/docs/data/sorting.mdx) shows how to turn sorting on. The [sorting tests](../../apps/storybook-grid/stories/__tests__/visual/column-sorting.test.tsx) hold the details.

---

_Replaces 0012._
