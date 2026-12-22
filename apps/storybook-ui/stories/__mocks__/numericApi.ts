import type { ApiSections } from '../DocsApi'
export const numericApi = {
  format: [
    'percent показывает долю в процентах. Для unit укажите идентификатор единицы (unit) или свою подпись (label).',
    'Use percent for ratios. For unit, supply a unit identifier (unit) or custom text (label).',
  ],
  value: [
    'Текущее значение. Для пустого поля передайте null.',
    'Controlled value. Pass null to clear.',
  ],
  defaultValue: [
    'Начальное значение неуправляемого поля. Восстанавливается при сбросе формы.',
    'Initial uncontrolled value. Restored on form reset.',
    'null',
  ],
  onValueChange: [
    'Допустимое изменение при вводе, очистке, отмене или шаге.',
    'Valid edits, clearing, undo and stepping.',
  ],
  onValueCommitted: [
    'Новое значение по Enter в поле или при выходе фокуса из группы. Шаг не подтверждает правку.',
    'Commits a change on Enter in the input or when focus leaves the group. Stepping does not commit.',
  ],
  min: [
    'Нижняя граница включительно. Для процентов передайте долю.',
    'Inclusive lower bound. Use a ratio for percentages.',
  ],
  max: [
    'Верхняя граница включительно. Для процентов передайте долю.',
    'Inclusive upper bound. Use a ratio for percentages.',
  ],
  step: [
    'Шаг кнопок и стрелок. По умолчанию 1, для процентов 0.01.',
    'Step for buttons and arrow keys. Defaults to 1 or 0.01 for percentages.',
  ],
  minFractionDigits: [
    'Минимум знаков после разделителя при отображении.',
    'Minimum displayed decimal places.',
    '0',
  ],
  maxFractionDigits: [
    'Максимум дробных знаков при вводе, включая конечные нули.',
    'Maximum decimal places including trailing zeros.',
  ],
  useGrouping: [
    'Разделять разряды при наборе.',
    'Group digits while typing.',
    'true',
  ],
  showStepper: [
    'Отображать кнопки изменения значения.',
    'Show step buttons.',
    'true',
  ],
  locale: [
    'Формат числа ru-RU или en-US. По умолчанию зависит от языка.',
    'Number format, ru-RU or en-US. Defaults to the language setting.',
  ],
  lang: [
    'Язык сообщений и исходный формат числа. Наследуется от контейнера.',
    'Message language and default format. Inherited from the container.',
  ],
  name: [
    'Имя поля в форме. Дробный разделитель при отправке — точка.',
    'Form key. Submitted decimal values use a dot.',
  ],
  invalid: [
    'Отметить ошибку приложения.',
    'Indicate an application error.',
    'false',
  ],
  required: [
    'Требовать значение для отправки формы.',
    'Require a value for form submission.',
    'false',
  ],
  label: ['Видимая подпись над полем.', 'Visible label above the input.'],
  placeholder: ['Подсказка в пустом поле.', 'Hint in an empty input.'],
  start: ['Содержимое перед числом.', 'Content before the number.'],
  end: [
    'Содержимое между числом и кнопками шага.',
    'Content after the number, before step buttons.',
  ],
  readOnly: [
    'Разрешить фокус и копирование без изменения значения.',
    'Allow focus and copying while preventing changes.',
    'false',
  ],
  disabled: [
    'Отключить ввод и исключить значение из формы.',
    'Disable the field and omit its value from forms.',
    'false',
  ],
  'aria-label': [
    'Доступное имя без видимой подписи.',
    'Accessible name when no visible label is present.',
  ],
  'aria-describedby': [
    'Идентификаторы пояснений и внешней ошибки.',
    'IDs of supporting text and external errors.',
  ],
} satisfies NonNullable<ApiSections['NumberField']>
