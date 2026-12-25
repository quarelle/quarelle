# Keyboard

**In short:** everything a mouse can do, the keyboard can do too, and a test fails if a new plugin forgets this. The table is one stop for Tab, and arrows move inside it.

## The problem

A table can hold thousands of buttons. If Tab visits each of them, a person never reaches the end of the page. But if the table takes all keys for itself, buttons inside the cells become impossible to reach.

Rows also appear and disappear during scrolling. If the focused cell leaves the page, the focus is lost, and the person starts again from the top.

## What we decided and why

**There are two levels, and both are complete.** With `enableKeyboardNavigation`, the table works like a spreadsheet: one Tab stop, and arrows between cells. Without it, the table is a plain table, and Tab visits each control in reading order. The first level costs some work on each cell, so an app turns it on.

**A cell has two modes.** Arrows move between cells. Enter does the main thing of the cell: it opens the editor or sorts the column. Ctrl+Enter goes to the buttons inside, and Escape comes back. Inside, Tab moves only between the controls of that cell. This follows the grid pattern of WAI-ARIA, which screen reader users already know.

**Focus isn't selection.** The active cell can be a header or a checkbox, which can't be part of a copied range. When both exist, an arrow moves both.

**Focus keeps its place, not its row.** After sorting, the active cell stays at the same position on the screen. If it followed the row, one key press could throw the person far away. The exception is a row or column that the person moves themselves: focus goes with it.

**The focused cell is never removed.** It stays in the page even when it is far outside the visible part. When a button disappears, for example after a menu closes, focus returns to its cell.

**Plugins describe their keys, and the table runs them.** A plugin says "Space on this cell selects the row". The table decides which action wins, and builds the list of shortcuts from the same descriptions. So the list always matches the plugins that are really on.

**Shortcuts belong to the platform.** The main key is Cmd on Apple and Ctrl elsewhere, and the other one does nothing. Keys that a Mac doesn't have get a replacement there. Tooltips and menus show the right keys.

**A shortcut is a key, not a letter.** Ctrl+A works on a Russian keyboard, where the same key types "ф". The cost is that on a French keyboard a plugin's shortcut follows the place of the key, not the letter on it.

**Dragging has commands instead of a keyboard drag.** Alt+Shift with an arrow moves a row or a column. The result matters, not the gesture.

### What we rejected

- **Navigation on top of cell selection.** Selection skips headers and service columns, so checkboxes and menus would stay out of reach.
- **Setting `tabindex` on every control inside cells.** Many of them belong to the app or to a plugin. The table catches Tab instead.
- **Ctrl and Cmd meaning the same everywhere.** The table would catch shortcuts of the system and of text fields.
- **A shortcut list written by hand.** It would soon differ from the plugins in the table.
- **Matching both the key and the letter.** On some keyboards one press would start two commands.

## What we changed our mind about

- **Navigation was a plugin.** But focus belongs to the table itself, and a plugin needed special holes in the core. Now it is an option of the table.
- **We promised the keyboard only with cell navigation.** WCAG asks for it always, so the plain table got the same promise.
- **One audit checked that controls exist.** It knew 13 plugins of 40, and didn't press anything. Now a register lists a test with real keys for each plugin.

## Rules

| Rule                                                                               | Checked by                                                                                                  |
| ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Every plugin has a keyboard test, or a written reason why it needs none            | [Keyboard register](../../tests/integration/keyboardRegistry.test.ts), KX1                                  |
| Every control works with Tab, Enter and Space, with cell navigation and without it | [Keyboard walk](../../apps/storybook-grid/stories/__tests__/visual/keyboard-registry.test.tsx), KX2 and KX3 |
| Escape closes every popup and returns focus to where it was opened                 | [Focus tests](../../apps/storybook-grid/stories/__tests__/visual/keyboard-focus.test.tsx), KX7              |
| Focus never falls back to the page after a change                                  | [Focus tests](../../apps/storybook-grid/stories/__tests__/visual/keyboard-focus.test.tsx), KX8              |
| Sticky parts never cover the active cell                                           | [Focus tests](../../apps/storybook-grid/stories/__tests__/visual/keyboard-focus.test.tsx), KX6              |
| What a tooltip shows on hover, it shows on focus                                   | [Focus tests](../../apps/storybook-grid/stories/__tests__/visual/keyboard-focus.test.tsx), KX9              |
| Code checks the main key through one function                                      | [Platform tests](../../libs/grid/engine/test/keyboardPlatform.dom.test.ts), KX11                            |
| Code compares letters of shortcuts by key code                                     | [Key code tests](../../libs/grid/engine/test/keyCodes.test.ts), KC3                                         |

## Behaviour

The [accessibility guide](../../apps/docs/src/content/docs/accessibility/overview.mdx) lists the keys. The guide to [moving around the table](../../apps/docs/src/content/docs/data/navigation.mdx) shows what an app can do. The tests for [moving between cells](../../apps/storybook-grid/stories/__tests__/visual/keyboard-navigation.test.tsx), [commands that replace the mouse](../../apps/storybook-grid/stories/__tests__/visual/keyboard-wcag.test.tsx) and [shortcuts](../../apps/storybook-grid/stories/__tests__/visual/keyboard-shortcuts.test.tsx) hold the details.

---

_Replaces 0021, 0031, 0220 and 0232._
