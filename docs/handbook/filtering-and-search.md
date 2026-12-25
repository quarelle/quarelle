# Filtering and search

**In short:** each column offers the filter that suits its data, and one search field looks through everything on the screen. The table always says that rows are hidden and offers a way back.

## The problem

People open a table to find a few rows among thousands. They rarely know the exact spelling, and they think in terms of "my open deals from this month", not in terms of operators.

A filter can also mislead. If someone forgets about it, they decide that a customer doesn't exist. If "Delete selected" acts on rows that the filter has hidden, they lose data. And "today" isn't the same day in London and in Tokyo.

## What we decided and why

**Column filters and search are two plugins.** They work alone or together, and a row must match all of them. An app that needs only a search field doesn't load the filter panels.

**The type of the column chooses the filter.** Text gets "contains" and "starts with", numbers get comparisons, dates get a calendar, and options get a list with checkboxes. The developer doesn't describe the filter again, and can turn it off for a column.

**In the browser, a filter applies at once.** There is no Apply button. Typing waits 0.2 seconds after the last key, and a click on an option doesn't wait at all.

**On the server, there is an Apply button.** Every keystroke would otherwise be a request. A condition that hasn't been applied yet stays in the panel after closing it, or after the server refuses the request. A dot on the filter button marks it.

**A list of options shows how many rows each one would give.** The count respects the other filters and the search, as in an online shop. A chosen option stays in the list even when its count is zero, otherwise nobody could clear it. When the server filters, it has to supply the counts.

**A saved filter keeps its meaning.** "This month" is stored as "this month", not as two dates, so it is still right next month. A filter is plain data that an app can save or put in a link.

**A calendar day has no time zone, and a moment does.** `2026-10-03` is the same day everywhere. For a date with time, the app can set one time zone for the table. Then all colleagues, and the server, agree on what "today" is.

**Search finds what people see.** It looks at the displayed text of the visible columns: "Warsaw", not the key `17`. A hint in the field lists the columns it searches, and the server receives the same list.

**Nothing is hidden in silence.** The Settings panel lists all filters, including those on hidden columns. The table can show "12 of 340 rows" and "3 selected, 1 hidden by filter". An empty result keeps the header and offers to reset the filters. A screen reader hears the new number of rows.

**"Select all" takes only the rows that match.** Rows chosen earlier stay chosen while a filter hides them, and the counter says so. Dragging rows is off during filtering, because the order on the screen isn't the real one.

**Search checks one text for each row.** The table joins the displayed values of a row once and reuses the result. The first search in 100,000 rows prepares this text. Later ones only compare it. The cost is memory for one more string per row.

### What we rejected

- **The browser's own date field.** It can't follow the table's theme. We use a ready, accessible calendar and load it when someone first opens a date filter.
- **An Apply button everywhere.** In the browser the answer is instant, so it would only add a click.
- **Searching hidden columns.** People wouldn't understand why a row was found.
- **Listing the searched columns inside the field.** The list doesn't fit, and disappears once someone types.
- **Stopping at the first match in a row.** The first search became faster, but the next one became almost three times slower.

## What we changed our mind about

- **A `filter` setting on every column.** The type of the column already says enough, so filters now come with it.
- **Sending a server request after each pause in typing.** The Apply button replaced it.
- **A Filters button in the toolbar.** Its list of active filters is now a section of the Settings panel.
- **Marking matches with a different letter colour.** It was hard to notice in the dark theme. Matches now have an amber background.
- **Opening the filter panel before it had loaded.** An empty box flashed first. The panel now loads when the pointer reaches the button, and opens complete.

## Rules

| Rule                                                                | Checked by                                                                                                                              |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Hiding a column doesn't remove its filter, and the filter shows     | [Filter tests](../../apps/storybook-grid/stories/__tests__/visual/filtering.test.tsx), FL13                                             |
| Rows chosen before filtering stay chosen                            | [Filter tests](../../apps/storybook-grid/stories/__tests__/visual/filtering.test.tsx), FL20                                             |
| An empty result keeps the header and offers a reset                 | [Filter tests](../../apps/storybook-grid/stories/__tests__/visual/filtering.test.tsx), FL27                                             |
| A filter can be saved as JSON without losing anything               | [Date](../../tests/integration/filteringDates.test.ts), DF4, and [option](../../tests/integration/filteringOptions.test.ts), SF5, tests |
| Days are counted in the table's time zone                           | [Date filter tests](../../tests/integration/filteringDates.test.ts), DF8                                                                |
| An unapplied server filter survives closing the panel and a failure | [Server filter tests](../../apps/storybook-grid/stories/__tests__/visual/filter-apply.test.tsx), FD5                                    |
| Search uses the displayed text of visible columns                   | [Filter tests](../../tests/integration/filtering.test.ts), FL14                                                                         |
| The search hint and the server get the same columns                 | [Search hint tests](../../tests/integration/quickSearchHint.dom.test.tsx), QS6 and QS7                                                  |
| Joined search text gives the same rows as checking every column     | [Search text tests](../../tests/integration/quickSearchJoined.test.ts), QT1                                                             |

## Behaviour

The [filtering guide](../../apps/docs/src/content/docs/data/filtering.mdx) shows how to turn filters and search on. The tests for [filters](../../apps/storybook-grid/stories/__tests__/visual/filtering.test.tsx), [options](../../apps/storybook-grid/stories/__tests__/visual/filtering-options.test.tsx), [dates](../../apps/storybook-grid/stories/__tests__/visual/filtering-dates.test.tsx) and [server filters](../../apps/storybook-grid/stories/__tests__/visual/filter-apply.test.tsx) hold the details.

---

_Replaces 0045, 0047, 0048, 0053, 0154, 0201, 0234, 0240, 0244, 0268, 0331, 0477, 0480 and 0481._
