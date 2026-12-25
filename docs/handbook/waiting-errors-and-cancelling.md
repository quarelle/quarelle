# Waiting, errors and cancelling

**In short:** the table shows waiting and failure on the thing that is changing, not on the button that was pressed. One operation has one sign, and cancelling is always quiet.

## The problem

One sort can start from a header button, a menu, a key or the app's code. If the sign of waiting is on the button, it appears on a button that nobody touched, or on none, because the menu is already closed.

Failures are worse. A person starts a change, scrolls away, and the value silently goes back.

## What we decided and why

**The sign is where the change is.** A cell that is being saved, or a row or column that was moved, shows its own waiting. A new sort or filter changes the whole table, so light runs under the header. Only work outside the table, such as a file export, shows a spinner on its own button. One place to look is worth more than feedback under the finger.

**A failed cell keeps a mark.** A red corner stays until the value is saved, changed or reset. A press on it shows the reason, and "Try again" when the app allows it. Rows and columns flash when they go back.

**No failure is lost.** Each one is announced to a screen reader and written into a list with the action, the place and the reason. A person who scrolled away finds it there.

**A busy object can be read, but not changed.** Selecting, copying and moving through it still work. An attempt to change it gets a short answer: it is still saving. Everything else in the table works as usual.

**Old rows stay during an update.** They become paler, and the person can go on reading. If the update fails, they return to normal, and a bar shows the reason and a retry. A skeleton appears only when there is nothing to show yet.

**The app tells the table about a failed load.** The table doesn't make the request, so it can't know. The app passes `loadError` and `onRetry`.

**An empty table explains itself.** Nothing loaded, nothing found, all columns hidden and a failed load are different, so each has its own message and its own way out. A plugin can add one more.

**Cancelling isn't an error.** After a cancel there is no red sign and no record. The callback gets a `signal` to stop its request, and a late answer is ignored.

**A button never changes into "Stop".** It keeps its name while the work goes on, and a second press does nothing. To cancel, a person uses the menu item, the bar under the header or Escape, and the app uses `table.cancelPending`. An export has no cancel control of its own, so there the app adds one if it needs it.

**Highlighting is for the app.** `table.highlight` colours a row, a cell or a column to say "look here". The fill never moves, because moving light means waiting.

### What we rejected

- **A sign on both the button and the object.** Two animations tell about one event.
- **Blocking the table during an update.** Each sort would stop the work.
- **Showing the error of a request inside the empty-table message when rows exist.** The person would lose the rows as well.
- **Accepting an answer after a cancel.** Then the cancel would promise nothing.

## What we changed our mind about

This topic changed more often than any other.

- **First the pressed control showed everything.** It worked for one button, and broke when an action had several ways to start.
- **Then both the button and the object did.** One failure was red in two places.
- **The busy button became a "Stop" button.** A second click by mistake cancelled the work, and longer delays only hid the problem.
- **Highlights could shimmer.** People read it as loading.
- **There was one option for each empty state.** Each new reason needed a new option in the core.

## Rules

| Rule                                                                   | Checked by                                                                                                    |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Buttons that change data show neither waiting nor failure              | [Waiting tests](../../apps/storybook-grid/stories/__tests__/visual/object-pending.test.tsx), OB1              |
| Work outside the table shows a spinner on its button                   | [Outside work tests](../../apps/storybook-grid/stories/__tests__/visual/object-process-failure.test.tsx), OB2 |
| A busy object can be read and copied, and only its changes are refused | [Waiting tests](../../apps/storybook-grid/stories/__tests__/visual/object-pending.test.tsx), OB5 and OB6      |
| Every way of saving a cell leaves the same mark after a failure        | [Cell mark tests](../../apps/storybook-grid/stories/__tests__/visual/cell-issue.test.tsx), OB7                |
| A second press doesn't cancel and doesn't start again                  | [Cancel tests](../../apps/storybook-grid/stories/__tests__/visual/cancel.test.tsx), CA2                       |
| Cancelling leaves no sign of failure                                   | [Cancel tests](../../apps/storybook-grid/stories/__tests__/visual/cancel.test.tsx), CA4                       |
| An answer after a cancel changes nothing                               | [Cancel tests](../../tests/integration/cancellation.dom.test.tsx), CA8                                        |
| A new reason for an empty table is a new record, not a new option      | [Empty state tests](../../tests/integration/stubs.test.ts), ES1                                               |
| A new operation has one sign of waiting, on the thing it changes       | Review                                                                                                        |

## Behaviour

The guide to [loading](../../apps/docs/src/content/docs/data/loading.mdx) shows what the app passes to the table, and the guide to [moving around the table](../../apps/docs/src/content/docs/data/navigation.mdx) shows highlights. The tests for [failed loads](../../apps/storybook-grid/stories/__tests__/visual/load-error.test.tsx), [empty tables](../../apps/storybook-grid/stories/__tests__/visual/stubs.test.tsx), [highlights](../../apps/storybook-grid/stories/__tests__/visual/highlight.test.tsx) and [operations on data](../../apps/storybook-grid/stories/__tests__/visual/pending-on-data.test.tsx) hold the details. [Editing, drafts and undo](editing-drafts-and-undo.md) covers saving a cell.

---

_Replaces 0055, 0061, 0080, 0094, 0095, 0096, 0101, 0123, 0127, 0134, 0136, 0150, 0152, 0153, 0155, 0177, 0224, 0251, 0252, 0269, 0306, 0358, 0388 and 0446._
