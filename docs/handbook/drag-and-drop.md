# Drag and drop

**In short:** what a person sees while dragging is what they get after dropping. The server may still say no, and then the row or the column returns to its old neighbours.

## The problem

Moving a row in a flat list is easy. Our tables also have trees, groups, headers in several levels, and lists where most rows aren't in the page. A row can move up, down, in or out of a parent, and not every place allows it.

The new order often lives on a server. If the server refuses, the table and the server silently disagree, unless someone notices.

## What we decided and why

**The dragged row shows its future place.** The place in the list turns into a grey outline of a row, with the indent of the level where it will land. With tree lines, all the visible lines are already drawn as they will be after the drop. This costs a calculation on every movement, so it runs only for the rows in view.

**A place that isn't allowed is shown under the pointer.** The floating copy of the row turns red, because people look there. If the same place allows another level, the row goes to the nearest allowed one, and no error appears.

**The structure of headers can't be broken by a gesture.** A column moves only inside its group, and a group moves as one block. Moving a column to another group changes the meaning of the header, so the app does it by changing `columns`.

**The callback may return a promise.** While it waits, the row or the column can't be moved again, but the others can. If the server refuses, the item returns next to its old neighbours, and moves made in the meantime stay. The app can turn the return off with `revertOnReject`.

**Children loaded from a server belong to the table until the app saves the move.** The table shows the row in its new place at once, but writes it down only after a success. Without `onRowDragEnd`, such a move isn't allowed, because nobody would save it.

**Each drag has a path without dragging.** A press on the handle opens a menu: move up, move down, and one level in or out. The edge of a column has "Wider" and "Narrower". WCAG 2.2 asks for this, and a keyboard doesn't count as the answer. The menu, the keyboard and the mouse call the same functions and follow the same limits.

**Rows and columns travel to new places.** After sorting, opening a group or a refused move, the eye can follow them. Only visible rows move, and a scroll ends the movement at once. If the whole list is replaced, nothing moves. People who prefer less motion see none.

When you drop a column, it and its neighbours settle in their new positions without sliding a second time. If another column moves back while you hold the handle, you can still follow its return.

**After a drop, nothing flies.** The floating copy disappears, and the row flashes in its new place.

### What we rejected

- **A line between rows as the indicator.** With tree lines it would repeat them and argue with them.
- **Moving a column into the pinned area to pin it.** It mixes two features and their callbacks.
- **Movement with CSS transitions on `top` and `left`.** The browser recalculates the layout on each frame.
- **An own flash colour for a dropped row.** "This row appeared here" is one message, so it has one look.
- **Animated showing, hiding and pinning of columns.** Too much risk for a small gain.

## What we changed our mind about

- **The slot was a coloured bar.** It was as wide as the table and shifted to the side, so it didn't look like a row. The outline replaced it.
- **The slot turned red on a wrong place.** It can be far from the pointer, and people missed it.
- **The floating copy flew into the slot.** They are two different pictures of one row, so the flight looked like extra noise.
- **A new column order was final.** When a server refused it, the screen kept the wrong order.
- **A double click reset the width of a column.** The first click opens a menu now, so "Reset width" is in the menu.
- **Dragging was off under headers with several levels.** Nobody needed it then. Later people did.

## Rules

| Rule                                                                          | Checked by                                                                                                                                                                                                  |
| ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The view before the drop matches the result after it                          | [Drop preview tests](../../apps/storybook-grid/stories/__tests__/visual/row-drop-preview.test.tsx), PV4                                                                                                     |
| A handle that is pressed without movement opens a menu with the same commands | [WCAG 2.2 tests](../../apps/storybook-grid/stories/__tests__/visual/wcag-22.test.tsx), DA1 and DA3                                                                                                          |
| A refused column returns to its neighbours, and other moves stay              | [Column drag tests](../../apps/storybook-grid/stories/__tests__/visual/column-drag-async.test.tsx), CO3                                                                                                     |
| A dragged item that has landed doesn't move a second time                     | [Row motion tests](../../apps/storybook-grid/stories/__tests__/visual/row-motion.test.tsx), RM10, and [column motion tests](../../apps/storybook-grid/stories/__tests__/visual/column-motion.test.tsx), CN2 |
| Copies of leaving rows are hidden from screen readers and input               | [Row motion tests](../../apps/storybook-grid/stories/__tests__/visual/row-motion.test.tsx), RM3                                                                                                             |
| Motion doesn't redraw React on every frame                                    | [Row motion tests](../../apps/storybook-grid/stories/__tests__/visual/row-motion.test.tsx), RM19                                                                                                            |
| Motion stops for people who prefer less of it                                 | [Row motion tests](../../apps/storybook-grid/stories/__tests__/visual/row-motion.test.tsx), RM14                                                                                                            |
| A new gesture that drags has a path with single presses                       | Review                                                                                                                                                                                                      |

## Behaviour

The guides for [rows](../../apps/docs/src/content/docs/features/rows.mdx) and [columns](../../apps/docs/src/content/docs/features/columns.mdx) show how to turn dragging on. The tests for [rows](../../apps/storybook-grid/stories/__tests__/visual/row-dragging.test.tsx), [columns](../../apps/storybook-grid/stories/__tests__/visual/column-dragging.test.tsx), [headers with groups](../../apps/storybook-grid/stories/__tests__/visual/column-dragging-nested.test.tsx) and [children from a server](../../apps/storybook-grid/stories/__tests__/visual/row-drag-lazy.test.tsx) hold the details. [Touch](touch.md) explains the hold before a drag.

---

_Replaces 0006, 0034, 0052, 0107, 0108, 0110, 0112, 0114, 0115 and 0137._
