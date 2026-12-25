# Languages and formats

**In short:** the language of the commands and the format of the data are separate settings. Translations are plain strings, so an app can load them from a file. The package contains the English text of the table, and the app brings the others.

## The problem

A Russian dispatcher works for a company that writes amounts in the American way and dates in the British way. One "language" setting can't describe this.

Plurals are hard as well. English has "1 row" and "5 rows", and Russian has three forms: «1 строка», «2 строки», «5 строк». Our first dictionary had a function for every label with a number. An app keeps its translations in JSON files, and a JSON file can't hold a function.

## What we decided and why

**There are four settings.** Each has a sensible value when it isn't given.

| Setting      | What it controls                                 | If not set                      |
| ------------ | ------------------------------------------------ | ------------------------------- |
| `lang`       | Grammar and the built-in commands of the UI Kit  | English                         |
| `locale`     | Numbers, also inside messages                    | `lang` if given, then `en-US`   |
| `dateLocale` | Dates, the clock and the first day of the week   | `locale`                        |
| `timeZone`   | Moments in time and where a day starts           | The time zone of the browser    |

**A label is a template.** The text `Selected {count} rows` has a named place for a number, and a translator can move it. Numbers and lists inside are formatted by the browser's own `Intl`. An app can still pass a function for an unusual case.

**Plural forms are separate keys.** `selectedRows_one` and `selectedRows_few` hold the forms, and `Intl.PluralRules` chooses one. For exactly zero, `_zero` is tried first in every language. i18next names its keys in the same way, so many apps already have files like this.

**One key is one whole sentence.** If the text depends on a condition, each case has a key of its own. A sentence glued from parts can't be translated well, because the order of words differs between languages.

**The app loads translations.** Setting `lang` doesn't bring a dictionary for the table. The app passes one in `localization`, and any missing label stays in English. The cost is one more step for the app, but nobody downloads languages that they don't use.

**A label belongs to the code that reads it.** Labels of the core have plain names, and labels of a plugin start with its name, such as `filtering.` or `cellEditing.`. A plugin written by someone else declares its labels in the same way. When several plugins need the same set, each of them connects it, so none depends on another by luck.

**A typo is reported.** TypeScript checks the names of labels and their parameters. A file loaded at run time has no types, so in development the table also warns about an unknown key.

**The language can change at any time.** Labels and announcements are replaced, while the table keeps its selection, filters and scroll position.

**The UI Kit has a provider of its own.** Controls outside the table don't need the table's dictionary. `UiLocaleProvider` sets the language and formats for a part of the page and can replace single messages. Without it, a control reads the nearest `lang` attribute in the HTML. On the server there is no page to read, so pass the language explicitly to get the same first frame.

**A region is a string.** The calendar takes `ru-RU`, not an object from a date library. The app doesn't import language modules, and we can change the library inside. The cost is that an app can't pass its own formatting functions this way.

### What we rejected

- **The ICU message syntax inside a string.** Keys with plural forms are simpler and match the files that apps have.
- **Our own list of plural rules.** The browser already knows them for every language.
- **Guessing formats from the language.** The person who reads Russian commands may need American numbers.

## What we changed our mind about

- **Labels with numbers were functions.** Even our English defaults were. They are now templates and serve as an example for translators.
- **`locale` once set both language and format.** They are now separate. An app that passed only `locale: 'ru-RU'` should add `lang: 'ru'`.
- **Plugin labels lay in the core dictionary.** The core knew the text of features that an app might not install. We moved them to their owners.

## What the checks can't see

Our tool finds missing, unknown and unused keys, wrong parameters and missing plural forms. It also asks for a new review when the English text changes. It doesn't understand meaning. A person has to read each translation.

## Rules

| Rule                                                                | Checked by                                                                                                                  |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Default labels are templates, not functions                         | [Localization tests](../../tests/integration/localization.test.ts), LC7                                                     |
| Each case of a sentence has a key of its own                        | [Localization tests](../../tests/integration/localization.test.ts), LC6                                                     |
| Numbers and lists in labels use `Intl`                              | [Localization tests](../../tests/integration/localization.test.ts), LC4                                                     |
| Language and number format are independent                          | [Table tests](../../apps/storybook-grid/stories/__tests__/visual/localization.test.tsx), LC5                                |
| A JSON file is enough to translate the whole table                  | [Table tests](../../apps/storybook-grid/stories/__tests__/visual/localization.test.tsx), LC9                                |
| Changing the language keeps the state of the table                  | [Table tests](../../apps/storybook-grid/stories/__tests__/visual/localization.test.tsx), LC10                               |
| The core reads only its own labels                                  | [Action tests](../../tests/integration/actionCatalog.dom.test.tsx), AN12                                                    |
| An explicit label wins over the provider                            | [Provider tests](../../apps/storybook-ui/stories/__tests__/visual/ui-locale.test.tsx), UIL1                                 |
| The calendar follows the region, not the language of commands       | [Calendar tests](../../apps/storybook-ui/stories/__tests__/visual/calendar-adapter.test.tsx), CALP12                        |
| Every label is used, and its translation matches in form            | `pnpm run check:i18n`                                                                                                       |
| A translation says the same as the English text                     | Review                                                                                                                      |

## Behaviour

The [localization tests](../../tests/integration/localization.test.ts) hold the rules for templates and plurals. How values in cells are formatted is described in [Columns and data types](columns-and-data-types.md), and date fields in [Dates and time](dates-and-time.md). For app developers there are the [customization guide](../../apps/docs/src/content/docs/customization/overview.mdx) and the [list of labels](../../apps/docs/src/content/docs/customization/localization-keys.mdx).

---

_Replaces 0132, 0359, 0450, 0451 and 0453._
