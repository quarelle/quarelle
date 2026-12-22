import type { ApiSections } from './DocsApi'
import type { DocsTranslation } from './DocsText'
import { Source } from '@storybook/addon-docs/blocks'
export const copy = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'SearchField позволяет искать при вводе или запускать поиск по Enter.',
    en: 'SearchField lets users search as they type or press Enter to search.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { SearchField } from \'@quarelle/ui\'\n\n<SearchField label="Поиск города" onSearch={findCity} />'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { SearchField } from \'@quarelle/ui\'\n\n<SearchField label="Search cities" onSearch={findCity} />'
        }
      />
    ),
  },
  states: { ru: 'Состояния', en: 'States' },
  empty: {
    ru: 'Крестик появляется при вводе. Клик по нему или Escape очищает запрос и оставляет фокус в поле. В пустом поле Escape доступен родительской панели.',
    en: 'The clear button appears as you type. Click it or press Escape to clear and keep focus. When empty, Escape is available to the parent panel.',
  },
  plain: {
    ru: 'Лупу можно скрыть. У полей только для чтения и недоступных полей нет кнопки очистки.',
    en: 'The search icon is optional. Read-only and disabled fields have no clear button.',
  },
  overflow: {
    ru: 'В узком поле перемещайте каретку, чтобы прочитать длинный запрос.',
    en: 'Move the caret to read a long query in a narrow field.',
  },
  behavior: { ru: 'Поведение', en: 'Behavior' },
  live: {
    ru: 'Введите часть названия. onValueChange меняет список сразу. Для серверного поиска задерживайте только запрос к серверу. Загрузку и ошибки показывайте рядом с результатами.',
    en: 'Type part of a name. onValueChange filters immediately. For remote searches debounce only the network request. Show progress and errors with the results.',
  },
  submit: {
    ru: 'Нажмите Enter, чтобы применить запрос через onSearch. После очистки нажмите Enter ещё раз, чтобы показать все города. Уход из поля не запускает поиск.',
    en: 'Press Enter to run onSearch. Clear and press Enter again to show all cities. Leaving the field does not run a search.',
  },
  form: {
    ru: 'Без onSearch клавиша Enter отправляет форму. Введите город, нажмите Enter, затем сбросьте поле. Сброс не меняет последний отправленный запрос.',
    en: 'Without onSearch, Enter submits the form. Enter a city, press Enter, then reset. Reset leaves the last submitted query unchanged.',
  },
} satisfies Record<string, DocsTranslation>
export const api = {
  SearchField: {
    label: ['Доступное имя поля.', 'Accessible name.'],
    lang: ['Язык команды очистки.', 'Language of the clear action.'],
    name: ['Ключ в FormData.', 'FormData key.'],
    value: ['Управляемый запрос.', 'Controlled query.'],
    defaultValue: ['Начальный запрос для сброса.', 'Initial query for reset.'],
    onValueChange: ['Ввод и очистка.', 'Input and clearing.'],
    onSearch: [
      'Поиск по Enter вместо отправки формы.',
      'Handle Enter instead of form submission.',
    ],
    placeholder: ['Пример запроса.', 'Example query.'],
    disabled: ['Отключить поле.', 'Disable the field.', 'false'],
    readOnly: ['Только чтение.', 'Prevent editing.', 'false'],
    showIcon: ['Показать лупу.', 'Show the search icon.', 'true'],
  },
} satisfies ApiSections
