# Accessibility

**In short:** a screen reader gets a real table with names, positions and spoken changes, and no meaning depends on colour alone. Machines check most of this. A person with a real screen reader checks the rest.

## The problem

Our table is made of `div` elements, so the browser knows nothing about rows and columns until we say it. And only a part of the rows is in the page. Without help, a screen reader would announce a table of thirty rows instead of ten thousand.

Many states were only a pale fill: selection, hover, waiting. In the Windows mode with a limited set of colours, the browser removes such fills, and the selection disappears.

## What we decided and why

**The table describes its full size.** Each cell knows its row and column number in the whole table, and columns are numbered as they stand on the screen. In a tree, a row also tells its level and its place among its neighbours.

**The role follows the behaviour.** With cell navigation the table is a `grid`, and with a tree a `treegrid`. Without navigation it is a plain `table`. A role promises keys, so we don't take one that we can't support.

**Names come from the dictionary.** Each button and checkbox takes its name from the texts that the app can translate. The header of a column is named by its title only, without the names of its buttons.

**Changes are spoken.** Sorting, selecting, copying, loading and errors go through one quiet region. Plugins and the app use it with `table.announce`.

**In forced colours we use the person's palette.** Selection becomes the system highlight, hover becomes an outline, and found rows get the system mark. All our highlight tones look the same there, so an app should also give them a label.

**With increased contrast, we raise only our own tones.** The colours of the app are the app's decision. The tones that we mix from them become stronger by themselves, and the app can switch this on or off.

**Danger is a tone, not a kind of button.** An action that destroys the person's data is red in every form: a button, an icon or a menu item. The colour is visible before the pointer comes, and the words still say what will happen.

### What we rejected

- **Hiding the difference of modes behind our own colours.** The person chose the palette for a reason.
- **A separate red button.** It couldn't be combined with other looks, and a menu item would need another way.
- **Only checking pairs of colours from the theme.** Transparent layers change the real colour, and such a check doesn't see them.

## What we changed our mind about

- **We trusted automatic rules alone.** They say that a name exists, not what is spoken. So we also compare what the browser gives to a screen reader, and read the speech of an emulator. This found an error text that was never announced.
- **Hints were the names of buttons.** A screen reader heard only "button".
- **An icon button was red only on hover.** Then the danger was visible too late.

## What machines don't check

Automatic tests can't prove that the table is accessible. They catch changes in what was already right.

- **Real screen readers differ.** Before a release, a person walks through the [manual script](../testing/screen-readers.md).
- **Contrast checks are paused now.** The sets for contrast in all states, and for the increased contrast mode, exist but don't run. The [roadmap](../roadmap.md) lists what must come back. Until then, contrast is a matter of review.

## Rules

| Rule                                                              | Checked by                                                                                                     |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| The table with all features has no errors in axe                  | [Accessibility tests](../../apps/storybook-grid/stories/__tests__/visual/a11y.test.tsx), A5 and A7             |
| Column numbers follow the order on the screen                     | [Accessibility tests](../../apps/storybook-grid/stories/__tests__/visual/a11y.test.tsx), A6                    |
| What the browser gives to a screen reader changes only on purpose | [Browser tree tests](../../tools/storybook/stories/__tests__/visual/a11y-tree.test.tsx), AX1                   |
| Typical actions are spoken                                        | [Speech tests](../../apps/storybook-grid/stories/__tests__/visual/screen-reader.test.tsx), SR2 and SR3         |
| Changes are announced, and the app can turn this off              | [WCAG tests](../../apps/storybook-grid/stories/__tests__/visual/wcag-aa.test.tsx), W9                          |
| Selection is visible in forced colours                            | [Forced colours tests](../../apps/storybook-grid/stories/__tests__/visual/forced-colors.test.tsx), HC1 and HC2 |
| System colours are used only in the forced colours mode           | [Theme tests](../../apps/storybook-grid/stories/__tests__/visual/theming-invariants.test.tsx), HC11            |
| An action that destroys data has the danger tone                  | [Danger tone test](../../tests/architecture/dangerTone.test.ts), DX11                                          |
| Text has a contrast of 4.5:1, controls and focus 3:1              | Review, until the paused checks return                                                                         |

## Behaviour

The [accessibility guide](../../apps/docs/src/content/docs/accessibility/overview.mdx) is for people who use the table. [Keyboard](keyboard.md) and [Touch](touch.md) cover the other ways to work with it.

---

_Replaces 0020, 0032, 0033, 0087 and 0206. [Contrast records 0088 and 0089 remain active](how-we-decide.md#until-the-move-is-finished)._
