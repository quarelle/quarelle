# Popovers and tooltips

**In short:** a tooltip helps to read, and a popover is a place to work. Both stay inside the window, and Escape closes one layer at a time.

## The problem

Fourteen files in the table built their own popover. They had four kinds of lines above the buttons and three different paddings. In a low window, the search and the buttons could push out all the rows between them.

Tooltips had the opposite trouble: they got in the way. The hint of a button in one row covered the buttons of the row above, and the pointer couldn't reach them.

## What we decided and why

**Three kinds, by task.** A `Tooltip` shows text. A `Popover` holds any content, such as a small form. A menu is a list of commands with its own keys. They share one surface, so they look the same, but we don't mix their keyboard rules.

**Small hints let the pointer through.** The hint of a button in the table repeats its name, so nobody needs to touch it, and the button under it still works. A hint with longer text, such as a cut-off cell, stays open while the pointer is on it, and its text can be selected. Outside the table this is the default.

This is a deliberate exception to the accessibility guideline about hover (WCAG 1.4.13). Such a hint only repeats a name that a screen reader and keyboard focus give as well.

**One hint at a time.** Hover on one button and focus on another could show two. The newest wins. In a list entry, the hint of the coloured dot appears with focus on the text, not on the buttons beside it. Escape hides a hint, or cancels one that is about to appear, without moving focus.

**A press with the mouse doesn't open a hint.** After a click the pointer is already leaving, and nothing would close it.

**One tooltip serves all cells.** A table has thousands of cells, and a tooltip in each would slow down scrolling. One listener on the table finds the cut-off text under the pointer. If the text is too long for a hint, a button opens it in a panel that scrolls.

**A popover has a header, a body and a footer.** Only the body scrolls, so the title and the buttons stay visible. If even one row doesn't fit between them, the whole panel scrolls. Its height never goes past the window.

**Steps inside one panel are a stack.** `PanelStack` replaces the content and shows a way back, instead of opening a second panel over the first. Going back returns to the same row and the same scroll position.

**Escape goes one layer up.** First an open list, then the edit, then the step, then the popover. Focus returns to the button that opened it. If that button can't take it any more, the next one that can does.

**A panel follows its button.** When the button scrolls out of sight, the panel asks to close.

**Panels keep the theme.** They are drawn at the end of the page, outside the table, where its variables don't reach. So each panel gets the class of the theme again. Replaced icons and components reach it too.

**A replaced part can use ours.** An app that puts its own component in place of our popover or skeleton can still draw the original inside it, without an endless loop.

### What we rejected

- **A tooltip component around each cell.** Too slow to mount and to scroll.
- **Making a panel modal.** Pressing outside and moving on with Tab are normal ways to leave a small panel.
- **A panel above a panel.** On a small screen the first one is hidden, and nobody knows what Escape will close.

## What we changed our mind about

- **Every hint could hold the pointer.** It was right by the guideline and blocked neighbouring buttons in the table.
- **Hints outside the table also let the pointer through.** There the space isn't so tight, and people tried to read them under the pointer.
- **Popovers and tooltips had one layer number.** Which one was above depended on the order in the page.

## Rules

| Rule                                                     | Checked by                                                                                                                                                                                          |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Our popovers use the shared surface                      | [Popover kit tests](../../tests/integration/popupKit.test.ts), PK1                                                                                                                                  |
| A small hint doesn't block the button under it           | [Pass-through tests](../../apps/storybook-grid/stories/__tests__/visual/tooltip-pass-through.test.tsx), TP1                                                                                         |
| Only one automatic hint is open                          | [Select button tests](../../apps/storybook-ui/stories/__tests__/visual/selectTrigger.test.tsx), TEX1                                                                                                |
| Escape cancels a hint that is about to open              | [Tooltip tests](../../apps/storybook-ui/stories/__tests__/visual/tooltip-lifecycle.test.tsx), THC2                                                                                                  |
| Cut-off text in a cell can be read with the keyboard     | [Cell hint tests](../../apps/storybook-grid/stories/__tests__/visual/overflow-tooltip.test.tsx), OT4 and FTP3                                                                                       |
| A popover fits the window and keeps its actions in reach | [Height tests](../../apps/storybook-grid/stories/__tests__/visual/popup-viewport.test.tsx), PVP1 and PVP3, [popover tests](../../apps/storybook-ui/stories/__tests__/visual/popover.test.tsx), POC2 |
| Escape closes one layer at a time                        | [Popover tests](../../apps/storybook-ui/stories/__tests__/visual/popover.test.tsx), POV4, [stack tests](../../apps/storybook-ui/stories/__tests__/visual/panel-stack.test.tsx), PSTK4               |
| Going back restores focus and scrolling                  | [Stack tests](../../apps/storybook-ui/stories/__tests__/visual/panel-stack.test.tsx), PSTK3                                                                                                         |
| A panel outside the table has the theme                  | [Loading theme tests](../../apps/storybook-grid/stories/__tests__/visual/theming-loading.test.tsx), UIKB36                                                                                          |
| A replacement can draw our own component                 | [Replacement tests](../../apps/storybook-grid/stories/__tests__/visual/role-delegation.test.tsx), UIKB9 to UIKB11                                                                                   |
| Nothing needed to go on is only in a tooltip             | Review                                                                                                                                                                                              |

## Behaviour

The tests for [popovers](../../apps/storybook-ui/stories/__tests__/visual/popover.test.tsx), [stacks](../../apps/storybook-ui/stories/__tests__/visual/panel-stack.test.tsx) and [menus](../../apps/storybook-ui/stories/__tests__/visual/menu.test.tsx) hold the details. [Touch](touch.md) explains how people without a pointer open a hint.

---

_Replaces 0075, 0100, 0258, 0323, 0324, 0325, 0329, 0348, 0349, 0350, 0354, 0371, 0373, 0374, 0379, 0387, 0389, 0394, 0395, 0399 and 0455._
