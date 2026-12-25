# Buttons and feedback

**In short:** all buttons are built from two bases, one with an icon and one with a label. A button keeps its name, size and focus in every state, and it never carries news about a failure.

## The problem

We measured every button in the table and found four sizes, four icon sizes and two resting colours. Each place had built its own. The same "Retry" was a pill in one message and a rounded box in another.

States had grown the same way. An active filter was a coloured icon in one place and a number in another. When the action was hidden inside a menu, nothing showed that the column was filtered.

## What we decided and why

**Two bases, one set of variables.** `IconButton` is for a well-known command, and `Button` is for a command with words. They share height, icon size, colours, focus ring and hint. Every other button adds only its behaviour.

**The place chooses the look.**

| Look      | Where                                                                       |
| --------- | --------------------------------------------------------------------------- |
| `outline` | On a surface with other content, and for the main one of several commands   |
| `ghost`   | In a popover, which already has an edge, and for the less important command |
| `overlay` | Above text or an image, with a solid background                             |

**Buttons in cells are smaller, but not too small.** They are 28 px, against 32 px elsewhere, because a wide button takes room from the column title. The part that a person can press is never smaller than 24 by 24 px.

**A dot means "on".** An action that changes the table, such as a filter or a pinned column, gets a dot in the corner of its icon. A number replaces the dot when there is something to count. The size of the button doesn't change. An open row isn't "on": its arrow turns instead.

**Large numbers become short.** A counter shows "99+", and a screen reader still gets the exact number. Negative numbers stay whole, because a "less than" sign next to a minus is hard to read.

**Waiting replaces the content, not the button.** A blocked button shows a spinner in the middle, keeps its size, name and focus, and ignores further presses. If the work goes on in the background and the button still works, its content comes back on hover and on keyboard focus.

**A choice is immediate.** Checkboxes, radio buttons, switches and tags have no waiting state of their own. The app applies the choice at once, and returns it if the server refuses.

**A label is never cut.** In a narrow place whole buttons move to the next line first. Then the text inside a button wraps. An ellipsis could hide what exactly will be deleted.

**A message stays until it isn't needed.** `Alert` has a tone, an icon, an action and a close button, each of them optional except the title. It has no timer unless the app sets one, because people read at different speeds. The time starts again after the pointer or the focus leaves. When space is short, the action moves under the text, and the title stays whole.

**The way back is in the bottom bar.** After two screens of scrolling, buttons appear that lead to the first row and the first column. Their place is reserved, so nothing moves. They jump over the far part and scroll smoothly through the last screen, and focus stays on the button.

### What we rejected

- **A floating "to top" button.** It covers the last row and the active cell.
- **A mark of failure on the button.** The object that failed already shows it.
- **`aria-pressed` set by the button itself.** A name like "Unpin" together with "pressed" makes no sense, so the author of the button chooses one way.
- **A different icon as the only sign of "on".** Two similar icons are hard to tell apart at 16 px.

## What we changed our mind about

- **A light ran around a waiting button.** It was hard to tell from the focus ring, so we use a spinner in the button.
- **A failed button stopped its light for a moment.** Nobody could tell this from success. We removed the state from all buttons.
- **"To top" jumped at once.** People didn't understand where the list had gone, so the last screen now moves.

## Rules

| Rule                                                             | Checked by                                                                                                       |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Buttons are built from the two bases                             | [Button source tests](../../tests/architecture/uiKitButtons.test.ts), BN8 and UB6                                |
| Both bases share size, corners and colours                       | [Button system tests](../../apps/storybook-grid/stories/__tests__/visual/button-system.test.tsx), UB1            |
| Keyboard focus shows the same ring in every look, shape and size | [Button system tests](../../apps/storybook-grid/stories/__tests__/visual/button-system.test.tsx), UB11           |
| A target in a header or a row is at least 24 by 24 px            | [Grid button tests](../../apps/storybook-grid/stories/__tests__/visual/compact-grid-buttons.test.tsx), GZ7       |
| "On" is shown by the base, with a dot or a number                | [Active state tests](../../apps/storybook-grid/stories/__tests__/visual/active-state.test.tsx), AV1, AV2 and AV5 |
| A menu button shows that an action inside it is on               | [Active indicator tests](../../apps/storybook-grid/stories/__tests__/visual/active-indicator.test.tsx), AI3      |
| A waiting button keeps its label, width and focus                | [Button tests](../../apps/storybook-grid/stories/__tests__/visual/button.test.tsx), BN15                         |
| A button that works in the background still shows its action     | [Waiting tests](../../apps/storybook-grid/stories/__tests__/visual/pending-arc.test.tsx), IR1, IR6 and UPB3      |
| Whole buttons wrap before their labels do                        | [Button tests](../../apps/storybook-grid/stories/__tests__/visual/button.test.tsx), BWR3                         |
| An alert only asks to be hidden, and the app decides             | [Alert tests](../../apps/storybook-ui/stories/__tests__/visual/alert.test.tsx), ALR3                             |
| After "to top", focus stays on the button                        | [Back to top tests](../../apps/storybook-grid/stories/__tests__/visual/back-to-top.test.tsx), BT8                |
| One task has at most one main command                            | Review                                                                                                           |

## Behaviour

Counters are covered by the [bubble tests](../../apps/storybook-ui/stories/__tests__/visual/bubble.test.tsx). [Waiting, errors and cancelling](waiting-errors-and-cancelling.md) explains where the table shows a failure, and [Actions and menus](actions-and-menus.md) how an action gets its button.

---

_Replaces 0062, 0082, 0097, 0098, 0105, 0128, 0129, 0135, 0183, 0242, 0250, 0253, 0254, 0257, 0267, 0300, 0304, 0312, 0313, 0314, 0315, 0332, 0336, 0343, 0344, 0357 and 0392._
