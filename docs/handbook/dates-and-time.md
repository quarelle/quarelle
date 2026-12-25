# Dates and time

**In short:** a date in a form is what a person sees on the calendar, not a moment on the world's clock. We keep it as text without a time zone, and nothing is saved until both the date and the time are complete.

## The problem

In JavaScript a date is a moment in time. Someone picks the 5th of March, the value passes through another time zone, and the server gets the 4th.

Typing a date is a string of small steps: a day, a month, a year. In the middle, the value is always wrong. Two separate fields for a date and a time, or for the two ends of a period, save a half of the answer when the person moves from one to the other.

Often only the server knows which days are free, and it answers for one month at a time.

## What we decided and why

**Values are plain text.** A day is `2026-03-05`, a time is `14:30`, and both together are `2026-03-05T14:30`. They say what the person chose, without a zone. The zone tells the calendar which day is today, and never moves the choice.

**One value, one field.** A date with a time, or a period, has one frame, one label, one error and one popover. Moving between its parts doesn't finish the edit.

**The same edit as in other fields.** The app gets each complete value while the person edits, and one commit on Enter or on leaving. Escape first closes the panel, then returns the old value. [Text and number fields](text-and-number-fields.md) explains why.

**We fill in nothing.** If the time is missing, it stays missing, and the field says so. Midnight would look like an answer that nobody gave. An unfinished date stays on the screen for correction.

**Typing and picking are equal.** The parts follow the order of the region, for example day first or month first. The arrow keys follow the step of minutes, but a person can type any minute.

**A calendar for days, a time field below it.** For a period with time, both times are visible together. The calendar itself knows only days, so an app can also use it alone.

**The app says which days are free.** `isDateDisabled` answers for a day, and other callbacks answer for a time or a whole period. A period can't pass over a day that is taken. A hint on a day may explain the reason, but it doesn't block the choice.

**A date isn't accepted before its month is loaded.** If a person types a date in another month, the field asks for that month and waits. The form doesn't send the old value in the meantime. If the person cancels, the late answer changes nothing.

**Typed order is kept, picked order is sorted.** In the calendar, two clicks make a period whichever comes first. When a person types an end before the start, it is probably a mistake, so we show an error.

**The calendar doesn't jump.** Its width comes from the seven columns of days. A long name of a month becomes short when it doesn't fit.

### What we rejected

- **`Date` objects as values.** Each app would have to remember to remove the time zone.
- **Loading the free days inside the calendar.** It would tie the calendar to one way of asking a server.
- **A separate calendar for periods.** It would repeat the navigation and all the accessibility work.
- **One list of times with a switch between start and end.** The second time would be hidden.

## What we changed our mind about

- **An unfinished date went away when the person left the field.** The form could then send the old value while a new one was on the screen.
- **The code turned days into dates in several places.** Each treated the change to summer time differently. Now there is one place. A clock time that happens twice keeps its earlier offset if it can, and a time that doesn't exist moves forward.

## Rules

| Rule                                                                       | Checked by                                                                                                                                                                        |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A time zone never changes the chosen day                                   | [Calendar tests](../../apps/storybook-ui/stories/__tests__/visual/calendar-public.test.tsx), CALP2, [value tests](../../tests/integration/dateEditValue.test.ts), DAYI2 and DAYI3 |
| A missing time isn't filled in                                             | [Date and time tests](../../apps/storybook-ui/stories/__tests__/visual/date-time-field.test.tsx), DTM3                                                                            |
| The date and the time are one edit                                         | [Date and time tests](../../apps/storybook-ui/stories/__tests__/visual/date-time-field.test.tsx), DTM2                                                                            |
| An unfinished value stays and stops the form                               | [Form tests](../../apps/storybook-ui/stories/__tests__/visual/segmented-form.test.tsx), SFM1 and SFM2                                                                             |
| The old value isn't sent while a new one is being checked                  | [Form tests](../../apps/storybook-ui/stories/__tests__/visual/segmented-form.test.tsx), SFM3                                                                                      |
| A late answer after a cancel changes nothing                               | [Date tests](../../apps/storybook-ui/stories/__tests__/visual/date-field.test.tsx), DTF4                                                                                          |
| A period can't include a day that is taken                                 | [Period tests](../../apps/storybook-ui/stories/__tests__/visual/date-range-field.test.tsx), DRF3                                                                                  |
| Wrong text from the app isn't turned into another date                     | [Calendar adapter tests](../../apps/storybook-ui/stories/__tests__/visual/calendar-adapter.test.tsx), CALP9                                                                       |
| A table without plugins loads neither the calendar nor the list of options | `pnpm run check:tree-shaking`                                                                                                                                                     |
| The calendar library stays behind our calendar                             | [Popover kit tests](../../tests/integration/popupKit.test.ts), DAYI1                                                                                                              |

## Behaviour

The tests for [time](../../apps/storybook-ui/stories/__tests__/visual/time-field.test.tsx), [periods with time](../../apps/storybook-ui/stories/__tests__/visual/date-time-range-field.test.tsx), [hints on days](../../apps/storybook-ui/stories/__tests__/visual/date-tooltips.test.tsx) and [changes to a period](../../apps/storybook-ui/stories/__tests__/visual/range-edit.test.tsx) hold the details. [Columns and data types](columns-and-data-types.md) describes dates in table cells.

---

_Replaces 0316, 0317, 0318, 0319, 0320, 0321, 0322, 0356, 0364, 0368, 0369, 0370 and 0384._
