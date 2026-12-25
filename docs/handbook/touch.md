# Touch

**In short:** a finger can't hover, can't press Shift and covers what it touches. So every feature has its own path for a finger, and the table follows the last input, not the type of the device.

## The problem

Our buttons appeared when the mouse was over a cell. On an Android phone they stayed invisible but still reacted to a press. On an iPhone the first touch showed them. A long press opened the context menu on one system and did nothing on the other.

A finger also has to do two jobs with one movement: scroll the table, and drag things in it.

## What we decided and why

**The table looks at the last input.** A laptop can have a mouse and a touch screen, and media queries describe only one of them. After a touch, the table shows its touch view. After a mouse movement, it goes back. There is no option for this, because the app doesn't know what the person will use next.

**The header keeps two things in view: the menu and the drag handle.** Other header buttons move into the menu, and a badge shows how many of them are active. Without the menu plugin, all the buttons stay visible, because there is no other place for them.

**In the body, only the touched cell shows its buttons.** If every cell showed them, a phone screen would hold little else.

**A drag starts after a short hold.** The finger must stay on the handle for 250 ms. A quick movement cancels the wait. So swiping over cells always scrolls, and a careless touch doesn't lift a row. A mouse starts at once, as before.

**A long press opens the context menu, and we do it ourselves.** Half a second, on every system, in the same way. The cost is that the system's own long press, which selects text, is off while the menu has items.

**The press area is as tall as the cell.** It isn't wider than usual, because buttons stand side by side, and overlapping areas are worse than small ones: the finger hits the wrong button.

**Every hidden gesture has a visible twin.** Sorting by several columns needs Shift with a mouse, so the menu offers "Add to sort". Escape doesn't exist on a phone, so the cell editor has "Done" and "Cancel". A tooltip opens after a long press on an icon or on shortened text, and releasing the finger then doesn't press the button.

**Hover doesn't stick.** Phones keep the hover look after a touch. While touch is the last input, hover styles are off.

### What we rejected

- **Media queries alone.** A laptop with a touch screen would never get the touch view.
- **Buttons that are always visible in all cells.** They fill the table and take the width from the text.
- **Wider press areas.** They would cover the neighbours.
- **Cancelling an edit with the toolbar's "Undo".** Editing would depend on another plugin.
- **One "Touch" section with all gestures in the examples.** People look for sorting in the section about sorting.

## What we changed our mind about

- **We trusted the general support of the browser.** An audit found six features with no path for a finger, and 17 that worked by luck, without a test. Now a register requires a touch test for each plugin.
- **Drag started after 5 pixels, as with a mouse.** A swipe over the handle turned into scrolling, or lifted a row by accident. The hold solved both.
- **The view followed the device.** Now it follows the last input.

## Rules

| Rule                                                                            | Checked by                                                                                                                                      |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Every plugin has a touch test, or a written reason why it needs none            | [Touch register](../../tests/integration/touchRegistry.test.ts), TV1                                                                            |
| A swipe over cells scrolls and never drags                                      | [Touch tests](../../apps/storybook-grid/stories/__tests__/visual/touch.test.tsx), TU9                                                           |
| Press areas are at least 24 pixels wide, as tall as the cell, and don't overlap | [Touch tests](../../apps/storybook-grid/stories/__tests__/visual/touch.test.tsx), TU11                                                          |
| Hover styles don't work after a touch                                           | [Mixed device tests](../../apps/storybook-grid/stories/__tests__/visual/touch-hybrid.test.tsx), TV4                                             |
| A quick double touch doesn't zoom the page                                      | [Mixed device tests](../../apps/storybook-grid/stories/__tests__/visual/touch-hybrid.test.tsx), TV5                                             |
| An action that needs a key with the mouse has a button or a menu item for touch | Review                                                                                                                                          |
| The editor stays visible above the screen keyboard                              | [Mixed device tests](../../apps/storybook-grid/stories/__tests__/visual/touch-hybrid.test.tsx), TV10, and Review on a real phone before release |

## Behaviour

The tests for [touch screens](../../apps/storybook-grid/stories/__tests__/visual/touch.test.tsx) and [devices with both a mouse and touch](../../apps/storybook-grid/stories/__tests__/visual/touch-hybrid.test.tsx) hold the details. [Selection and clipboard](selection-and-clipboard.md) describes choosing cells with a finger.

---

_Replaces 0086, 0231 and 0341._
