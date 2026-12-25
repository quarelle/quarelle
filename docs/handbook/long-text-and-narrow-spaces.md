# Long text and narrow spaces

**In short:** where the height can grow, text wraps. Where it can't, text is cut with "…" and can be read in full. Numbers in counters and the names of commands are never cut.

## The problem

We don't know how long a text will be. Column titles, options and reasons of errors come from the app. A translation is often much longer than the original, and a person can make the letters bigger.

Our first rules differed from place to place. A long command made a menu wider than the screen. The counter below the table showed "Loaded 12,3…", which is worse than showing nothing.

## What we decided and why

**The role of the text decides.**

| Text                                          | What happens                                                             |
| --------------------------------------------- | ------------------------------------------------------------------------ |
| The name of a command, a title, a label       | It wraps, because people must know what they press                        |
| A command in a menu                           | The menu has a width limit, and the row grows in height                  |
| A cell, or an option in a long list           | One line with "…", and the full text in a hint                           |
| A condition of a filter, the reason of a failure | Two lines, then "…", and the full text in a hint                      |
| A counter                                     | It changes to a short form, such as "12 selected"                        |
| A link inside a text                          | It wraps with the paragraph, also in the middle of a long address        |
| A value in a number field                     | The start of the number and the unit stay visible                        |

**Rows of long lists have one height.** Such a list draws only what is visible, and it can count positions only when all rows are equal. So options are cut, not wrapped.

**Cutting is measured, not guessed.** The number of letters says little about the width. We compare the real size after layout, and again when the width, the font or the text changes. A hint appears only when something is really hidden.

**The full text is there without a mouse.** When a person moves to an option with the arrows, its hint opens at the side of the list, so it doesn't cover the neighbours. A cut-off explanation becomes a stop for Tab, but only while it is cut off. [Touch](touch.md) uses a long press.

**A number is shortened only for the eye.** In a narrow number field, editing, selecting and copying work with the whole value.

**Short forms are for the eye too.** A screen reader hears the whole phrase, "12 rows selected".

**When space returns, so does the text.** Nobody has to press anything.

### What we rejected

- **Wrapping options in long lists.** Each row would have to be measured, for the sake of a few long names.
- **Cutting the commands of a menu.** The part that tells two commands apart is often at the end.
- **A plugin that shows and copies the full text of a cell.** We designed it and didn't build it. The hint, and a scrolling panel for very long text, already cover reading and copying.
- **Keeping an explanation in the Tab order at all times.** Most reasons are short, and each person would make one more step before "Try again".

## What we changed our mind about

**Hints appeared only on hover and on focus of the text itself.** In lists the focus stays on the search field, so people who use a keyboard never saw the full name of an option.

## Rules

| Rule                                                         | Checked by                                                                                                              |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| A menu has a width limit, and long commands wrap             | [Long text tests](../../apps/storybook-grid/stories/__tests__/visual/text-overflow.test.tsx), TX1                                                                       |
| A cut-off name in a list has a hint, and a whole one doesn't | [Long text tests](../../apps/storybook-grid/stories/__tests__/visual/text-overflow.test.tsx), TX4                                                                       |
| Numbers in counters are never cut                            | [Long text tests](../../apps/storybook-grid/stories/__tests__/visual/text-overflow.test.tsx), TX7                                                                       |
| A screen reader gets the full form of a short counter        | [Long text tests](../../apps/storybook-grid/stories/__tests__/visual/text-overflow.test.tsx), TX6                                                                       |
| A narrow number field keeps the start and the unit           | [Number tests](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx), NUMF37                                                                      |
| An explanation is a stop for Tab only when it is cut off     | [Empty state tests](../../apps/storybook-grid/stories/__tests__/visual/stubs.test.tsx), ES21                                                                            |
| Escape hides a hint before it closes the list                | [Option hint tests](../../apps/storybook-ui/stories/__tests__/visual/option-hint.test.tsx), OLH2                                                                      |
| A long link wraps and stays one stop for Tab                 | [Link tests](../../apps/storybook-ui/stories/__tests__/visual/text-link.test.tsx), TLW1                                                                               |
| Every field has a story with a value that doesn't fit        | [Story tests](../../tools/storybook/unit/uiStories.test.ts), UG10                                                       |
| Check a new component in both languages and with one long word | Review                                                                                                                |

## Behaviour

[Buttons and feedback](buttons-and-feedback.md) and [Popovers and tooltips](popovers-and-tooltips.md) describe their own layouts. [Layout, sizing and pinning](layout-sizing-and-pinning.md) covers the width of columns.

---

_Replaces 0083, 0248, 0284, 0347, 0351 and 0355._
