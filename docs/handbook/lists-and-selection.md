# Lists and selection

**In short:** we have a separate control for each way of choosing, and all of them follow one set of rules. The app owns the choice, a row has one target, and moving through a list doesn't change anything.

## The problem

Choosing one of five sizes, turning on three settings and finding a city among ten thousand look alike. They need different controls. A single "list with checkboxes" tried to do all of it: each row had both a row and a checkbox to press, and a screen reader met two controls for one choice.

Large lists come from a server in pages. The chosen item may not be on the page that is loaded, and it must keep its name.

## What we decided and why

**The task names the control.**

| Task                                            | Control                                    |
| ----------------------------------------------- | ------------------------------------------ |
| Turn one setting on or off                      | `Checkbox`, or `Switch` if it acts at once |
| Several independent settings in a form          | `CheckboxGroup`                            |
| One of a few options that should all be visible | `RadioGroup`, or `Segments` for a view     |
| Choose from a list that stays on the page       | `ListBox`                                  |
| Choose from a list that opens                   | `Select`                                   |
| Type to find an option                          | `Combobox`                                 |
| Show what is chosen, and remove it              | `TagGroup`                                 |

**The app owns the choice.** A control reports the new choice and shows what the app returns. `1`, `"1"` and `false` are different keys. A form can send only text, so for other keys the app says how to write them.

**Moving isn't choosing.** In a list, arrows move the active row, and Enter, Space or a press chooses it. A list is one stop for Tab. In a group of checkboxes, each one is a stop. Radio buttons follow the habit of the web: an arrow moves and chooses.

**One row, one target.** A list shows a check mark at the right side, for one choice and for many. There is no checkbox inside a row. If a row has several commands, it is a `ListItem`, and its buttons stand next to each other, not inside each other.

**The label is a part of the control.** A press on the text works, and the mark stands at the first line when the text wraps.

**Searching never changes the choice.** Chosen items that the search hides stay chosen. In a `Combobox` a person can erase the old name to type a new one, and the choice is cleared only if they leave the field empty.

**Limits stop adding, not removing.** At the maximum, other rows are skipped, and chosen ones can be taken off. The minimum is checked when the person leaves or sends the form, so replacing one of two required items is possible. The app can also fix an item, so that it can't be removed.

**A closed field shows whole names.** It lists as many names as fit, then "+N". The full list is in a hint. A `Combobox` with many items turns them into tags when a person enters it.

**Loading keeps the place.** Rows stay during a refresh. The next page loads near the end, and a failure there has its own retry. For a new search the old rows can't be chosen any more, and placeholders come only after a short wait, so a fast answer doesn't flash.

**Focus always has somewhere to go.** After a tag is removed, focus goes to the next one, then to the previous, then to the group. The removed tag leaves the keyboard order at once, and only a picture of it fades.

**Long lists draw only what is visible.** All rows have one height, measured once and again when the font changes.

### What we rejected

- **A checkbox inside each row of a list.** Two targets for one choice.
- **Options as JSX children.** A list that draws only a part must know all keys and names before.
- **Taking the type of keys from the first option.** An empty list has no first option.
- **Moving the search field when results shrink.** The panel keeps its side while it is open.

## What we changed our mind about

- **`Checklist` was one control for all cases.** We split it into `CheckboxGroup` and `ListBox`.
- **Each control had its own waiting state.** A request usually belongs to a form or a page, not to a checkbox. Among the controls on this page, only `Select` and `Combobox` can now be blocked while a choice is being saved.
- **The first pace of tag removal was too fast.** Neighbours moved before anyone saw what had gone.

## Rules

| Rule                                                            | Checked by                                                                                                                                                                                |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Keys of different types stay different                          | [Selection tests](../../apps/storybook-ui/stories/__tests__/visual/selection.test.tsx), SLP1, [radio tests](../../apps/storybook-ui/stories/__tests__/visual/radio-form.test.tsx), RGK1   |
| Moving the focus in a list doesn't choose                       | [Selection tests](../../apps/storybook-ui/stories/__tests__/visual/selection.test.tsx), SLP3                                                                                              |
| A row in a list has one target                                  | [Selection tests](../../apps/storybook-ui/stories/__tests__/visual/selection.test.tsx), SLP4                                                                                              |
| A search keeps hidden choices                                   | [Selection tests](../../apps/storybook-ui/stories/__tests__/visual/selection.test.tsx), SLP6, [select tests](../../apps/storybook-ui/stories/__tests__/visual/select.test.tsx), SELX2     |
| Only leaving an empty field clears a choice                     | [Combobox tests](../../apps/storybook-ui/stories/__tests__/visual/combobox.test.tsx), CBP1                                                                                                |
| At the maximum, adding is skipped and removing works            | [List tests](../../apps/storybook-ui/stories/__tests__/visual/listBox.test.tsx), LBR1, [selection tests](../../apps/storybook-ui/stories/__tests__/visual/selection.test.tsx), SLP9       |
| A failed page can be loaded again without losing the place      | [Loading tests](../../apps/storybook-ui/stories/__tests__/visual/async-options.test.tsx), ASL3                                                                                            |
| After a removal, focus stays in the group                       | [Tag tests](../../apps/storybook-ui/stories/__tests__/visual/tag.test.tsx), TAG2, [tag navigation tests](../../apps/storybook-ui/stories/__tests__/visual/tag-navigation.test.tsx), TAG10 |
| The active row of a long list is always in the page and visible | [Selection tests](../../apps/storybook-ui/stories/__tests__/visual/selection.test.tsx), SLP5                                                                                              |
| Lists don't load the table's code                               | [Shared layer tests](../../tests/architecture/sharedLayer.test.ts), UIKB21 and UIKB29                                                                                                     |
| A new control for choosing has a task that no other one covers  | Review                                                                                                                                                                                    |

## Behaviour

The tests for [checkbox groups](../../apps/storybook-ui/stories/__tests__/visual/checkboxGroup.test.tsx), [segments](../../apps/storybook-ui/stories/__tests__/visual/segments.test.tsx), [rows with commands](../../apps/storybook-grid/stories/__tests__/visual/list-item.test.tsx) and [links inside a panel](../../apps/storybook-ui/stories/__tests__/visual/navigation-item.test.tsx) hold the details. [Columns and data types](columns-and-data-types.md) explains how a column gets its options from a server.

---

_Replaces 0260, 0261, 0262, 0263, 0264, 0265, 0266, 0270, 0291, 0292, 0293, 0294, 0295, 0296, 0297, 0298, 0299, 0301, 0302, 0303, 0307, 0308, 0310, 0311, 0327, 0328, 0342, 0345, 0346, 0352, 0353, 0363, 0365, 0366, 0380, 0381, 0383, 0393, 0396 and 0463._
