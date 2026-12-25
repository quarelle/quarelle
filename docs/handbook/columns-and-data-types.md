# Columns and data types

**In short:** a column says once what kind of value it holds. The cell, sorting, filtering, search, editing, copying and export all follow from that. The data keeps its original value, and only the presentation changes.

## The problem

People expect a table to treat a price as a price everywhere. It should look like money, sort as a number, accept `1,5` from someone who writes decimals with a comma, and arrive in Excel as a number.

Our first columns couldn't do that. Each feature had its own setting: one for the filter, another for reading typed text, a third for option labels. They could disagree. A date appeared as JavaScript's long date string, the Excel export guessed the cell type from the filter setting, and search looked at raw values that nobody could see.

## What we decided and why

**One setting, `dataType`.** There are nine built-in types: text, number, boolean, date, date with time, both kinds of date stored as text, record, and decimal number stored as text. An app can add its own type on top of a built-in one, or change a built-in type for the whole table. A setting on the column itself always wins. Plugins ask the column for its type and never work it out themselves, so a plugin from another author gets the same answer as ours.

**Neutral until asked.** A number is shown as it is and a date as `2026-10-31`. We don't switch to local formats on our own, because the data would then change its look with the interface language. The app turns that on with `format`.

**Search and labels follow what people see.** Quick search looks at the displayed text. A column that stores a warehouse key but shows its name is a `lookup`: it searches and sorts by the name, while saving and filtering use the key. Text is sorted by the rules of the table's language, and empty values stay last in both directions.

**Exact decimals.** Many servers send money as text to keep every digit. Turning it into a JavaScript number loses digits after about the fifteenth, so we compare such values as decimals. In Excel, a longer value is exported as text, because Excel would round it. The cost is that we only count these values. Adding them up needs decimal arithmetic, which we don't have.

**Units are never guessed.** In a percent column, typing `15` means 15%. A number pasted with the wrong currency or unit is rejected, and the other cells are still pasted. We don't convert grams to kilograms or dollars to euros, because rounding and rates belong to the app.

**Typed text must make sense.** If the text doesn't fit the type, the field shows an error and nothing is saved.

**Service columns are marked, not named.** Checkboxes, drag handles and row actions live in columns that plugins add. The core marks these columns itself. A plugin can also say when its column is needed: the expand column is hidden if no row has children. That answer depends on the data, not on the current filter or page, so columns don't jump while someone types in the search box. Hiding such a column doesn't change the visibility settings the app has saved.

### What we rejected

- **Guessing the type from the data.** The first row may be empty or unusual, and a wrong guess is hard to notice. There are two small exceptions: a `Date` object is shown as a date, and an edited cell without a type follows its previous value.
- **A type for each cell.** Sorting and filtering a column of mixed types has no clear rule.
- **Adding and removing service columns as the data changes.** A new list of columns rebuilds the whole table model.

- **Recognising a service column by a public ID.** The packages export the IDs, because an app needs them to pin or order these columns before the table exists. But an app may pick a similar ID for its own column, so code that already has a column calls `getServiceColumn()`.

## What we changed our mind about

- **Option columns were types of their own.** Single and multiple choice used to be data types. That mixed two questions: what is stored, and where its label comes from. Now the type describes the stored key and `lookup` describes the labels.
- **Options sorted in the order they were listed.** They now sort by label, like all other text. A column that needs a special order, such as the stages of a sale, sets its own `sortFn`.
- **Numbers were aligned to the right.** They now start where text starts, and a column can choose `align: 'end'`. Digits still have equal width.
- **Service columns were recognised by their ID.** An app column with `actionColumn` in its ID lost its header and sorting.

## Rules

| Rule                                                                        | Checked by                                                                          |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Ask the column for its type with `getDataType()`, never read the setting    | [Data type tests](../../tests/integration/dataTypes.test.ts), DT3                   |
| Sorting, filters, search and export support every built-in type             | [Data type tests](../../tests/integration/dataTypes.test.ts), Review                |
| Empty values stay last in both directions                                   | [Data type tests](../../tests/integration/dataTypes.test.ts), DT10                  |
| Decimals stored as text are never turned into JavaScript numbers to compare | [Data type tests](../../tests/integration/dataTypes.test.ts), TY10 and TY11         |
| Text that doesn't fit the type is not saved                                 | [Edit tests](../../tests/integration/cellEditWrite.dom.test.tsx), EW5               |
| A pasted amount in another currency or unit is rejected                     | [Paste tests](../../tests/integration/cellWrites.dom.test.tsx), GMC5 and GMU4       |
| Recognise a service column by the core's mark, not by its ID                | [Service column tests](../../tests/integration/serviceColumns.test.ts), SX1         |
| A service column appears because of the data, not the filter or page        | [Service column display](../../tests/integration/servicePresence.dom.test.tsx), SC2 |

## Behaviour

[Column definitions](../../apps/docs/src/content/docs/features/columns.mdx) is the user guide. The tests for [lookups](../../tests/integration/columnLookup.test.ts), [sets of keys](../../tests/integration/lookupSets.test.ts), [percentages](../../tests/integration/percent.test.ts), [currencies](../../tests/integration/currency.test.ts) and [units](../../tests/integration/measurement.test.ts) hold the details.

---

_Replaces 0050, 0063, 0139, 0165, 0172, 0174, 0402, 0403, 0404, 0405, 0406, 0444 and 0445._
