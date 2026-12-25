# Editing, drafts and undo

**In short:** what a person typed is never lost in silence. The app owns the data, so every change, and every undo, is a request to the app that can wait, fail and be repeated.

## The problem

A person types a value, scrolls away, and the cell leaves the screen. Or the server says no. Or a colleague changes the same cell first. In each case it is easy to lose the text without a word.

With paste and fill, one movement changes thousands of cells. Now one bad value, one refusal or one mistake costs much more, and people expect Ctrl+Z to help.

## What we decided and why

**Text in an open editor belongs to the table, not to the editor.** The editor may disappear when the row scrolls away or the page changes. When the person comes back, the text is still there. If editing ends without saving, the app receives the text and the reason.

**Leaving the cell saves it.** Only Escape cancels. If the value isn't valid, the editor stays open and shows why. People expect this from other tables.

**The app receives a value, not a string.** A number column gives a number, and a date column gives a date. The editor also follows the type: a calendar, a list, or a checkbox that changes at once.

**Saving can take time.** The callback may return a promise. The cell shows the new value and a waiting mark, and the person can edit the next cell. If the server refuses, the cell goes back to its data, shows the reason, and opens again with the rejected text.

**The app decides about conflicts.** If the value changed during editing, the app receives the old, the current and the new one. Comparing one cell can't replace a version check on the server. A strict mode, which refuses to save in this case, is an option.

**Paste, fill, clear and code use one path.** They all become one list of changes with the same checks. The app can receive the list in one call. Good cells are saved and bad ones are reported, because one wrong date shouldn't cancel ten thousand cells.

**Saving with a button is a mode.** Changes stay as drafts until "Apply". A cell shows its draft, but sorting, filters and export use the saved data, so a row doesn't jump while someone types. New and deleted rows can be drafts too. The table doesn't warn people who leave the page with unsaved changes. The app has the list of drafts and knows when a warning is needed.

**One panel shows everything that isn't saved.** Each change is one entry with its own "Apply" and "Revert", in the order people made them. We don't group them by row: a new row is one action, however many values it has. Filters that aren't applied yet come below, because they change the view and not the data. A press on an entry shows its cell or row.

**Undo is a new change, not a return to the past.** A request that was sent can't be called back. So undo writes the old value along the usual path, and the server can refuse it. If someone else has changed the cell since, undo skips it and says so.

**History follows rows, not their places.** Sorting, filters and new data don't clear it.

**Large changes have a limit.** Above 5,000 cells the table asks, and above 15,000 it refuses. A mistake of this size is hard to repair, and the page would freeze. The numbers come from a measurement: on a processor slowed down four times, writing takes about 70 ms for each 1,000 cells, so 15,000 cells need about one second. An app can change both numbers or remove them.

**A change from outside can flash.** This is a plugin. It ignores the person's own changes, because they already know about them.

### What we rejected

- **One request for each pasted cell.** Thousands of requests, and no single answer. It stays only for apps without the list callback.
- **All or nothing when some cells are wrong.** One bad cell would destroy a large paste.
- **Pasting into rows hidden by a filter.** Excel sometimes does it, and people change data they can't see.
- **A new row always at the top.** It is simpler, but then nobody can insert a row in the middle.
- **A new row placed by the current sorting and filters.** It could leave the screen as soon as it was added.
- **A crossed-out deleted row.** The line works only for text, and a cell can hold icons or the app's own content. The whole row is dimmed instead.
- **A copy of all data for undo.** The table doesn't own the data, and with a server it holds only a part.
- **Sorting and filters in the same history.** Ctrl+Z would undo a sort before the edit that the person wants back.
- **Undoing over someone else's change by default.** It would erase their work in silence.

## What we changed our mind about

- **A click outside the cell used to cancel editing.** People lost what they typed.
- **The waiting cell was grey.** It looked disabled. Now a light runs around its border.
- **A failed "Apply" marked every cell.** When the network fails, no cell is wrong. Now there is one message with "Retry".
- **"Close" in the failure log also discarded the edit.** Closing a message and losing work are different actions, so now they are different buttons.
- **Fill by dragging was going to wait for undo.** Undo exists now, but dragging the handle still only changes the range by default. A familiar movement shouldn't start writing data.

## Rules

| Rule                                                                            | Checked by                                                                                                        |
| ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Typed text survives scrolling, a new page and sorting                           | [Editing session tests](../../apps/storybook-grid/stories/__tests__/visual/action-sessions.test.tsx), SS3 and SS4 |
| Leaving a cell with an invalid value keeps the editor open                      | [Editing session tests](../../apps/storybook-grid/stories/__tests__/visual/action-sessions.test.tsx), SS8         |
| A refusal keeps the rejected text for the next try                              | [Saving tests](../../apps/storybook-grid/stories/__tests__/visual/async-callbacks.test.tsx), AS6                  |
| Code that writes cells follows the same checks as people                        | [Cell writing tests](../../tests/integration/cellWrites.dom.test.tsx), WR21                                       |
| Sorting, filters and export ignore drafts                                       | [Draft tests](../../apps/storybook-grid/stories/__tests__/visual/manual-save.test.tsx), DR15                      |
| A draft that is already being saved isn't sent twice                            | [Manual save tests](../../tests/integration/manualSave.dom.test.tsx), DR25                                        |
| The panel lists changes in the order they were made, with filters below         | [Panel tests](../../apps/storybook-grid/stories/__tests__/visual/unsaved-changes.test.tsx), DR44                  |
| "Apply" and "Revert" on an entry act only on that entry                         | [Panel tests](../../apps/storybook-grid/stories/__tests__/visual/unsaved-changes.test.tsx), DR45                  |
| Undo skips cells that someone else has changed                                  | [History tests](../../tests/integration/editHistory.dom.test.tsx), UD8                                            |
| The size limit counts only cells that would really change                       | [Cell writing tests](../../tests/integration/cellWrites.dom.test.tsx), LM1                                        |
| Every new way to change data uses the common path, so that limits and undo work | Review: no test can find a write that goes around it                                                              |

## Behaviour

The [editing guide](../../apps/docs/src/content/docs/data/editing.mdx) shows how an app saves edits, answers with a refusal and adds undo. The tests for [cell editors](../../apps/storybook-grid/stories/__tests__/visual/typed-editors.test.tsx), [paste](../../apps/storybook-grid/stories/__tests__/visual/paste.test.tsx), [fill](../../apps/storybook-grid/stories/__tests__/visual/fill.test.tsx), [new and deleted rows](../../tests/integration/rowDrafts.dom.test.tsx) and [the result of "Apply"](../../tests/integration/applyOutcome.dom.test.tsx) hold the details. [Selection and clipboard](selection-and-clipboard.md) explains what a copy contains.

---

_Replaces 0040, 0041, 0057, 0175, 0176, 0178, 0219, 0221, 0222, 0223 and 0227._
