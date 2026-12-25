# Layout, sizing and pinning

**In short:** the app sets the starting sizes, the user adjusts them, and the user's choice wins. All tables share one layout, with or without grouped headers. Whatever is hidden from view, such as a filter on a hidden column, can still be found in one place.

## The problem

A wide table never fits the screen. People pin the columns they need, resize some, hide others and scroll. Each of these is simple alone. Together they raise awkward questions. Does a column that fills the free space still do so after someone resizes it? What happens to a filter when its column is hidden? Where should the totals stand if the table has only three rows?

Size matters for speed too. The table draws only the rows and columns in view, so it has to know heights and widths before it draws anything.

## What we decided and why

**Fixed row height, unless you ask for more.** Rows are 50 pixels high by default, and the app can change that with one number. With a known height, the scrollbar is right from the first frame, even for 100,000 rows. Long text can wrap inside that height. With the `textWrap` plugin, a column can also make its rows grow. Only drawn rows are measured, so the scrollbar drifts a little as you scroll. Growth stops at ten lines by default, because one huge comment could otherwise fill the whole screen.

**Columns can share the free width.** A column with `flex` takes a share of the space that is left. If the user resizes it, it keeps the user's width, and the others divide the rest. Shared widths are never reported to the app as user choices. Otherwise a saved layout would carry the width of someone else's screen.

**Fit to content uses what is drawn.** Double-clicking the edge of a column fits it to its header and the rows on screen. A longer value further down may still be cut off. Checking every row would be slow, and with server data the other rows aren't there.

**Pinned columns look ordinary until something slides under them.** Only then do they get a shade and a shadow. Under grouped headers, a whole top-level group is pinned by default, so that its header stays in one piece. The app can allow pinning single columns, which splits the group's header.

**One order for cell colours.** A cell can be selected, highlighted, hovered and pinned at once. The state of the cell beats the state of the row, and a highlight beats row selection. We wrote the order down because it used to depend on which CSS rule happened to be longer.

**Hiding a column changes only what you see.** Its sorting, filter and grouping keep working, as in other tables. Removing them silently would lose the user's settings. The column menu says what remains and offers one button to clear it. All columns can be hidden, and the empty table then offers to bring them back.

**One Settings button.** Filters, sorting, grouping and columns are sections of one panel, and plugins can add their own. It takes one more click to reach the column list, but the toolbar stays short.

**Controls above, facts below.** The toolbar changes the table. The status bar says how much data there is and where you are in it. Each appears when a plugin has something to put there. An app can move a button, hide a bar or replace it with its own component. Hiding a bar removes its controls but doesn't switch the features off.

**The status bar fits its content, not a list of screen widths.** Plugins and apps put their own things there, so we can't know the width in advance. The table measures it. If one line is too short, the bar first hides optional labels, and then uses two lines. The rows get the space that is left, so the last row is never covered.

**A page changes only when the reader expects it.** A new sort, filter, search or grouping goes back to the first page. With server pages this happens when a person makes the change. If the app makes it, the app also decides about the page. A saved edit or a moved row doesn't, although the data has changed. If fewer pages remain, the table shows the last one. Pages count top-level rows, so a parent and its children stay together, and a page can show more rows than its size. Screen readers hear the row number in the whole list. With server pages, the app must give the total number of rows. Without it the pager isn't shown, and the console says why.

**The footer holds anything, not only totals.** It stays at the bottom of the scroll area, or follows the last row with `footerPosition: 'inline'`. The `columnTotals` plugin counts all rows that pass the filters, on every page. If the browser has only part of the rows and the server sends no total, none is shown, because a sum of the loaded rows would look like the real one.

### What we rejected

- **TanStack's automatic return to the first page.** It reacts to every change of the data, so each edit would move the reader.
- **Density modes** such as compact and comfortable. A number does the same job, and the app can build its own switch from it.
- **Row height for the whole table by content.** Measuring every cell is slow, so columns opt in one by one.
- **Clearing sorting and filters when a column is hidden, or asking first.** The first loses work, and the second interrupts a common action.
- **A separate container for the footer.** Its columns would have to be kept in step with the body during scrolling.

## What we changed our mind about

- **Grouped headers had a layout of their own.** It drew every column. With 1,000 columns, the first draw took over three seconds on a slowed-down processor, against about 0.2 for a plain header. Now both use the same layout and draw only the columns in view.
- **Header cells were merged by hand.** Apps had to add empty groups and count rows. The table now works it out from the columns.
- **A toolbar button for each feature.** We added buttons for sorting and grouping next to filters and columns, found it was too many, and moved them all into Settings.
- **The last visible column couldn't be hidden.** That rule dates from when an empty table had nothing to say.
- **Changing the row height moved the reader.** We first kept the scroll position in pixels. Now the first visible row stays in place.
- **Tree levels were indented by 32 pixels.** Deep trees left no room for text, so the step is now 16, and a theme can change it.

## Rules

| Rule                                                                            | Checked by                                                                                                           |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| The full height of a table with fixed rows is right from the first frame        | [Row height tests](../../apps/storybook-grid/stories/__tests__/visual/row-height.test.tsx), RH4                      |
| Measuring rows above the screen doesn't move the visible rows                   | [Text wrap tests](../../apps/storybook-grid/stories/__tests__/visual/text-wrap.test.tsx), AH11                       |
| Shared widths leave no gap on the right and never reach the app's saved widths  | [Flexible column tests](../../apps/storybook-grid/stories/__tests__/visual/flex-columns.test.tsx), FX6 and FX8       |
| Grouped headers draw only the columns in view                                   | [Header tests](../../apps/storybook-grid/stories/__tests__/visual/head-window.test.tsx), NV1                         |
| Pinned and ordinary cells show the same state                                   | [Cell colour tests](../../apps/storybook-grid/stories/__tests__/visual/cell-fill-precedence.test.tsx), FP1–FP3       |
| A hidden column still shows its sorting, filter and grouping in the column menu | [Hidden column tests](../../apps/storybook-grid/stories/__tests__/visual/hidden-column-transforms.test.tsx), HT3–HT6 |
| Hiding a bar doesn't switch off the features in it                              | [Panel tests](../../apps/storybook-grid/stories/__tests__/visual/panels.test.tsx), PB10 and PB11                     |
| The table never adds up only the loaded part of the rows                        | [Column total tests](../../tests/integration/columnTotals.dom.test.tsx), CT7                                         |
| In two lines, the status bar doesn't cover the last row                         | [Narrow status bar tests](../../apps/storybook-grid/stories/__tests__/visual/status-bar-narrow.test.tsx), SB9        |
| Editing or moving a row keeps the current page                                  | [Combination tests](../../apps/storybook-grid/stories/__tests__/visual/cross-plugin.test.tsx), X8 and X9             |
| Children stay on the page of their parent                                       | [Pagination tests](../../tests/integration/pagination.test.ts), PG9                                                  |
| A plugin that changes rows out of sight adds a section to Settings              | Review                                                                                                               |

## Behaviour

The user guides are [sizing](../../apps/docs/src/content/docs/display/sizing.mdx), [visibility, order and pinning](../../apps/docs/src/content/docs/display/layout.mdx), [headers](../../apps/docs/src/content/docs/display/headers.mdx) and [panels](../../apps/docs/src/content/docs/display/panels.mdx). The tests for [resizing](../../apps/storybook-grid/stories/__tests__/visual/column-resizing.test.tsx), [fitting to content](../../apps/storybook-grid/stories/__tests__/visual/column-autosize.test.tsx), [pinning](../../apps/storybook-grid/stories/__tests__/visual/column-pinning.test.tsx) and [the footer](../../apps/storybook-grid/stories/__tests__/visual/footer-position.test.tsx) hold the details.

---

_Replaces 0011, 0013, 0035, 0038, 0046, 0049, 0051, 0059, 0077, 0111, 0118, 0126, 0131, 0133, 0184, 0197, 0204, 0205, 0207, 0215, 0216, 0217, 0218, 0441, 0442, 0443, 0469 and 0476._
