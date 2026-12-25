# Rendering and virtualization

**In short:** the table draws only the rows and columns near the screen. It prepares more of them in the direction you scroll, draws a new screen in small pieces, and never leaves a blank strip where rows should be.

## The problem

A table with a million rows can't put a million rows on the page. Drawing only the visible part is a common solution, called virtualization, and we take the basis for it from TanStack Virtual. The difficulties start after that:

- If the table redraws at every row it passes, scrolling stutters.
- If it draws late, the reader sees empty space.
- Drawing the first screen of a large table can block the page.
- Browsers limit how tall an element can be. In Firefox, a list of about 360,000 rows used to collapse to nothing.

## What we decided and why

**Keep a stock of rows ahead.** The table holds about ten extra rows in the direction of scrolling and one behind. While the visible part stays inside this band, the browser simply moves it, and nothing is redrawn. The band is refilled before it runs out. If a jump goes beyond it, the visible rows are drawn at once, in the same step, so there is no blank frame. The cost is that each refill draws several rows together.

**Placeholders only when scrolling is really fast.** Above 2,000 pixels a second downwards, or 4,500 sideways, new cells show a grey bar instead of their content. Cells that were already drawn keep theirs. When the page freezes for a moment, the browser reports a lot of movement at once. We divide that movement by the whole pause, so a slow scroll on a slow computer doesn't look fast.

**Draw the first screen in pieces.** The table first shows an empty frame of the right size, then fills it row by row from the top. The page can respond in between. In our measurements, the longest freeze while opening a table of 1,000 by 1,000 cells with all plugins fell from about 530 to 60 milliseconds. The cost is that rows appear a frame or two after the table itself. An app that needs them at once can set `enableIncrementalRender: false`.

**Lists can be longer than the browser allows.** Above eight million pixels, the table keeps its real height within the limit and calculates row positions itself. The mouse wheel still moves by the normal distance, and every row can be reached. Dragging the scrollbar or scrolling by touch is coarser there, because each pixel covers more rows.

**Don't recalculate what didn't change.** When rows are added, removed or expanded, the part of the code that made the change tells the virtualizer where it starts. Positions before that point stay, and rows after it only shift. A wrong hint would put rows in the wrong place, so development builds check every hint against a full calculation.

**Go to a row by its ID.** `scrollToRow` works for rows that aren't on the page yet. It switches to the right page by itself. It opens collapsed parents only when asked, because what is open is the user's choice. For a row that is filtered out or not loaded, it answers `false`.

**The loading state has the shape of the table.** Placeholders use the real columns, widths, pinning and header, so nothing jumps when the data arrives. One band of light passes over all of them, instead of each one blinking on its own. Toolbar buttons that already make sense, such as search, work before the data comes.

**Group rows can stay under the header.** In a long group, `stickyRows` keeps its row in view, one line for each level. It is off by default, because it changes how the table looks.

### What we rejected

- **Drawing new columns bit by bit during scrolling.** It left blank areas up to 524 pixels wide and took 20–30% more work.
- **Drawing everything a moment later.** Frames got shorter, but fast scrolling showed gaps, and a row we had just scrolled to wasn't there to receive focus.
- **Our own scrollbar** for very long lists. We would have to rebuild touch, inertia and accessibility.
- **Detecting the browser by name** to learn its height limit. We measure the limit, because it can change.

## What we changed our mind about

- **Redrawing at every row.** The band replaced it. In a test with all plugins, scrolling sideways took less than half the work.
- **Cutting very long lists and warning the developer.** That was our first answer to the browser limit. The same day we found a way to show all the rows.
- **A loading screen that was a separate, simpler table.** It had eight equal columns, and everything jumped when the data came.
- **Lighter cells.** We tried to draw each cell with fewer components, measured no gain and removed the code. A month later, in another form, it made opening a table about 5% faster, and we kept it.
- **Animated row backgrounds.** Sorting started an animation in every row on the screen. Stripes now change at once.

## Rules

| Rule                                                                                           | Checked by                                                                                                    |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Only the rows and columns near the screen are on the page                                      | [Virtualization tests](../../apps/storybook-grid/stories/__tests__/visual/virtualization.test.tsx), V1 and V2 |
| Scrolling draws only the rows that arrive                                                      | [Work counters](../../apps/storybook-grid/stories/__tests__/visual/work-counters.test.tsx), PF4               |
| After a jump, the visible rows are drawn in the same frame                                     | [First screen tests](../../apps/storybook-grid/stories/__tests__/visual/window-portions.test.tsx), WS2        |
| Slow scrolling never shows placeholders, even after a freeze                                   | [Fast scrolling tests](../../libs/grid/engine/test/fastScrollDetector.test.ts), FS1                           |
| Code reads and sets the vertical scroll position only through the shared layer                 | [Long list tests](../../tests/integration/scrollStretch.test.ts), XS10                                        |
| A hint about changed rows gives the same positions as a full calculation                       | [Row change tests](../../tests/integration/rowChanges.dom.test.tsx), HV3–HV7                                  |
| Our faster way to build header rows gives the same result as TanStack's                        | [Header tests](../../tests/integration/headerGroups.test.ts), HG1–HG3                                         |
| Loading placeholders match the real columns                                                    | [Placeholder tests](../../apps/storybook-grid/stories/__tests__/visual/skeleton.test.tsx), SL1                |
| A style that changes during scrolling is set on the cells that need it, not on the whole table | [Style rule test](../../tests/integration/pinnedStuckRules.test.ts), PZ1                                      |
| An optimisation stays only if a measurement confirms it                                        | Review                                                                                                        |

## Behaviour

[Virtualization](../architecture/virtualization.md) and [rendering](../architecture/rendering.md) describe the mechanism. [Loading, refresh and errors](../../apps/docs/src/content/docs/data/loading.mdx) is the user guide for loading states. The tests for [very long lists](../../apps/storybook-grid/stories/__tests__/visual/scroll-stretch.test.tsx), [going to a row](../../apps/storybook-grid/stories/__tests__/visual/scroll-to-row.test.tsx) and [rows that stay in view](../../apps/storybook-grid/stories/__tests__/visual/sticky-rows.test.tsx) hold the details. [Why TanStack, and where we left it](why-tanstack.md) explains our changes to TanStack Virtual, and [How we measure speed](how-we-measure-speed.md) explains the numbers.

---

_Replaces 0005, 0008, 0060, 0071, 0076, 0104, 0121, 0122, 0141, 0142, 0145, 0147, 0160, 0161, 0202, 0203, 0208, 0209, 0210, 0211, 0213 and 0214._
