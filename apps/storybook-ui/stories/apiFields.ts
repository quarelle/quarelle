// Shared descriptions for properties with the same semantics in several components.
export const apiFields = {
  disabled: ['Блокирует взаимодействие.', 'Prevents interaction.', 'false'],
  readOnly: [
    'Сохраняет фокус и запрещает изменение значения.',
    'Keeps the control focusable and prevents changes.',
    'false',
  ],
  className: [
    'CSS-класс корневого элемента.',
    'CSS class for the root element.',
  ],
  ariaLabel: ['Доступное имя.', 'Accessible name.'],
  labelledBy: [
    'ID элементов с доступным именем.',
    'IDs of elements that provide the accessible name.',
  ],
  caption: [
    'Текст кликабельной подписи. Без подписи задайте доступное имя.',
    'Clickable label text. Provide an accessible name when omitted.',
  ],
  inputRef: ['Ссылка на скрытое поле формы.', 'Ref to the hidden form input.'],
  form: ['ID связанной формы.', 'ID of the associated form.'],
  name: ['Имя поля при отправке формы.', 'Field name submitted with the form.'],
  required: [
    'Требует выбора для отправки формы.',
    'Requires a selection before submitting the form.',
    'false',
  ],
  nativeButton: [
    'Указывает, что корневой элемент является кнопкой HTML.',
    'Indicates that the root is a native button.',
    'false',
  ],
  render: [
    'Заменяет корневой элемент. Сохраните его атрибуты и ref.',
    'Replaces the root element. Forward its attributes and ref.',
  ],
  style: [
    'Стили или функция от состояния элемента.',
    'Styles or a function of the current state.',
  ],
  checked: [
    'Текущее значение при управлении из приложения.',
    'Current value when controlled by the application.',
  ],
  action: {
    type: ['Роль кнопки в форме.', 'Button behavior in a form.', "'button'"],
    disabled: ['Блокирует действие.', 'Prevents activation.', 'false'],
    onClick: [
      'Вызывается при активации кнопки.',
      'Called when the button is activated.',
    ],
    pending: [
      'Показывает загрузку и блокирует повторное нажатие.',
      'Shows progress and blocks repeated activation.',
      'false',
    ],
    'aria-busy': [
      'Показывает загрузку и сохраняет возможность нажатия.',
      'Shows progress while keeping the button actionable.',
    ],
    focusableWhenDisabled: [
      'Оставляет отключённую кнопку в порядке обхода Tab.',
      'Keeps the disabled button in the tab order.',
      'false',
    ],
    tooltipWhenDisabled: [
      'Показывает подсказку на отключённой кнопке и сохраняет фокус по Tab.',
      'Enables the tooltip and keyboard focus when disabled.',
      'false',
    ],
  },
  tone: [
    'Используйте danger для действий с необратимой потерей данных.',
    'Use danger for actions that permanently discard data.',
  ],
  tooltipSide: [
    'Предпочтительная сторона подсказки. Допустимы top, right, bottom и left.',
    'Preferred tooltip side. Use top, right, bottom or left.',
    "'top'",
  ],
  link: {
    href: ['Адрес перехода.', 'Destination URL.'],
    target: ['Где открыть ссылку.', 'Where to open the link.'],
    rel: [
      'Отношение ссылки к текущей странице.',
      'Relationship to the current page.',
    ],
    download: [
      'Предлагает скачать файл. Можно указать имя.',
      'Suggests downloading the file, optionally with a filename.',
    ],
    onClick: [
      'Обрабатывает нажатие на ссылку.',
      'Handles a click on the link.',
    ],
  },
} as const
