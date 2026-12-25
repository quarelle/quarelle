# Text and number fields

**In short:** a field never changes what a person typed without telling them. It reports each good value while they type, and says once when the edit is finished.

## The problem

Form libraries usually tell the app only that the text changed. The rest is left to each app: when to save, what Escape does, when to show an error, where to put it.

Numbers are harder. JavaScript can't keep `9007199254740993.01` and `9007199254740993.02` apart, so a sum can lose its last digits without a warning. An input mask may drop half of a pasted value. And `12.5%` can be stored as 12.5 or as 0.125.

## What we decided and why

**One plain field, and finished ones above it.** `Field` is a native input with a frame and room at both ends. The app connects its label and error. `TextField`, `TextArea`, `NumberField`, `DecimalField` and `PhoneField` do this themselves and also know when an edit begins and ends.

**Two events with different meanings.** `onValueChange` gives each acceptable value at once, for a live total. `onValueCommitted` comes once, on Enter or when the focus leaves the whole field, and that is the moment to save. Ten presses on the plus button are one edit. In a `TextArea` Enter makes a new line, so only leaving it finishes the edit.

**Escape returns the value from before the edit.** It works on one level at a time: first an open list, then the edit, then the popover around it. Resetting the form also drops the edit, without saving it first.

**A wrong value stays on the screen.** We don't round it, cut it or move it into the allowed range. The field explains the reason, and the person corrects it. The error first appears when the edit ends or the form is sent. After that it is checked at each key, so it goes away as soon as the value is right.

**A paste is taken whole or refused.** Letters among digits, a second phone number or another currency are never thrown away silently.

**Two number fields, for two types of value.** `NumberField` gives a `number`. `DecimalField` gives a string such as `"10.50"`, and keeps every digit and the last zeros. Choose it for money. The type of the value is clear from the name of the component, not from an option. An empty field gives `null`, which isn't zero.

**The step is a help, not a limit.** The buttons and the arrow keys move by a step and stop at the limit. A person can still type a value between the steps.

**The app names the unit.** A percent can be a share (0.125) or a plain number with a sign (12.5). We never guess from the size of the number. Changing the format doesn't change the stored value.

**Phone numbers become international.** The country code is a part of the text. The committed value has the standard E.164 form, and the flag only shows the country that the field has understood.

**`Form` shows our messages, not the browser's.** The browser's bubble covers the field and may speak another language. `Form` shows all errors at once and moves focus to the first wrong field.

**Messages don't make the page jump.** An empty message takes no space. When it appears, its height changes smoothly, while a screen reader gets it at once.

### What we rejected

- **One number field with an option for the type.** TypeScript would know the type only sometimes, and an empty field would tell nothing.
- **Correcting the value by ourselves.** A person who pastes 1500 with a limit of 1000 would send 1000 and not notice.
- **Checking the limit at each key.** With a minimum of 10, nobody could type 15.
- **Asking the app to install the mask library.** It would be one more version to match. It is hidden behind one file, and an app without number and phone fields doesn't get it.

## What we changed our mind about

- **Each press on a step button was a finished edit.** One change was saved many times, and nothing could undo all of it.
- **Digits lost their grouping during an edit.** The text jumped under the cursor, so now the spaces and commas stay.
- **The error was checked only at the next exit.** People had corrected the value and still saw the error.

## Rules

| Rule                                                       | Checked by                                                                                                                                                                                          |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An edit is finished once, on Enter or on leaving the field | [Number tests](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx), NUMF21, [text tests](../../apps/storybook-ui/stories/__tests__/visual/text-field.test.tsx), TXFP2         |
| Escape returns the value from before the edit              | [Number tests](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx), NUMF22 and NUMF27                                                                                         |
| Escape in a popover closes one level at a time             | [Form edit tests](../../apps/storybook-ui/stories/__tests__/visual/text-form-edit.test.tsx), TFE2                                                                                                   |
| A step and a typed value keep all digits                   | [Number tests](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx), NUMF2 and NUMF16                                                                                          |
| A paste is checked before the mask can change it           | [Number tests](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx), NUMF12, [form edit tests](../../apps/storybook-ui/stories/__tests__/visual/text-form-edit.test.tsx), TFE4 |
| An error stays until the first correct value               | [Number tests](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx), NUMF42                                                                                                    |
| Changing the format doesn't change the value               | [Number tests](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx), NUMF29 and NUMF33                                                                                         |
| A form with an error isn't sent, and focus goes to it      | [Form tests](../../apps/storybook-ui/stories/__tests__/visual/form-validation.test.tsx), UFM1 and UFM2                                                                                              |
| Mask and phone libraries stay behind their adapters        | [Boundary tests](../../tests/architecture/numericMaskBoundary.test.ts), NUMF15 and PHF11                                                                                                            |
| A new field has the same two events and the same Escape    | Review                                                                                                                                                                                              |

## Behaviour

The tests for [text](../../apps/storybook-ui/stories/__tests__/visual/text-field.test.tsx), [long text](../../apps/storybook-ui/stories/__tests__/visual/text-area.test.tsx), [numbers](../../apps/storybook-ui/stories/__tests__/visual/numeric-fields.test.tsx) and [phones](../../apps/storybook-ui/stories/__tests__/visual/phone-field.test.tsx) hold the details. Editors in table cells have their own rules, described in [Editing, drafts and undo](editing-drafts-and-undo.md).

---

_Replaces 0271, 0272, 0273, 0275, 0276, 0277, 0278, 0279, 0280, 0281, 0282, 0283, 0285, 0286, 0287, 0288, 0289, 0290, 0360, 0361, 0362 and 0367._
