export const textControlApi = {
  label: ['Видимая подпись поля.', 'Visible field label.'],
  description: [
    'Постоянное пояснение под полем.',
    'Persistent description below the field.',
  ],
  error: [
    'Ошибка приложения, блокирующая подтверждение и отправку.',
    'Application error that blocks commit and submission.',
  ],
  id: ['Идентификатор ввода.', 'Input ID.'],
  name: ['Имя поля в FormData.', 'Field name in FormData.'],
  inputMode: ['Подсказка для экранной клавиатуры.', 'On-screen keyboard hint.'],
  autoComplete: ['Назначение поля для автозаполнения.', 'Autofill purpose.'],
  placeholder: ['Пример значения в пустом поле.', 'Example shown when empty.'],
  value: [
    'Строка, которой управляет приложение.',
    'String controlled by the application.',
  ],
  defaultValue: [
    'Начальная строка при внутреннем управлении и сбросе.',
    'Initial and reset value for uncontrolled input.',
    "''",
  ],
  onValueChange: [
    'Ввод, очистка и восстановление по Escape.',
    'Typing, clearing and restoring with Escape.',
  ],
  minLength: [
    'Минимальная длина непустой строки.',
    'Minimum length for a nonempty string.',
  ],
  maxLength: [
    'Предел ввода в единицах UTF-16.',
    'Input limit in UTF-16 units.',
  ],
  showCount: [
    'Показывает длину и заданный предел.',
    'Displays length and the optional limit.',
    'false',
  ],
  disabled: [
    'Исключает поле из обхода и отправки.',
    'Excludes the field from tab order and submission.',
    'false',
  ],
  readOnly: [
    'Разрешает выделение и копирование без правки.',
    'Allows selection and copying without editing.',
    'false',
  ],
  required: [
    'Требует непустую строку.',
    'Requires a nonempty string.',
    'false',
  ],
  'aria-describedby': [
    'Дополнительные идентификаторы пояснений через пробел.',
    'Additional space-separated description IDs.',
  ],
} as const
