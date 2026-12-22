import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsStates, DocsTranslation } from './DocsText'
import { numericApi } from './__mocks__/numericApi'

export const copy = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'DecimalField позволяет вводить точные десятичные значения и сохраняет все цифры, включая конечные нули.',
    en: 'DecimalField preserves exact decimal values, including trailing zeros.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Масса" defaultValue="12.50" />'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="12.50" />'
        }
      />
    ),
  },
} satisfies Record<string, DocsTranslation>

export const states = {
  composition: {
    title: { ru: 'Единицы измерения', en: 'Units' },
    description: {
      ru: 'Выберите единицу измерения через `unit`. Поле показывает её рядом с числом на языке `locale`. При вставке можно указать ту же единицу или только число. Пересчёт между единицами выполняет приложение.',
      en: 'Choose a unit with `unit`. The field displays it next to the number using `locale`. Paste a number alone or with the matching unit. The application handles conversions.',
    },
    example: {
      ru: "import { DecimalField } from '@quarelle/ui'\n\n<DecimalField\n  label=\"Масса\"\n  defaultValue=\"12.50\"\n  format={{ style: 'unit', unit: 'kilogram' }}\n/>",
      en: "import { DecimalField } from '@quarelle/ui'\n\n<DecimalField\n  label=\"Weight\"\n  defaultValue=\"12.50\"\n  format={{ style: 'unit', unit: 'kilogram' }}\n/>",
    },
  },
  customUnit: {
    title: { ru: 'Своя единица измерения', en: 'Custom unit' },
    description: {
      ru: 'Если в `Intl` нет нужного обозначения, передайте его через `format.label`. Приложение отвечает за перевод подписи. В форму и обработчики попадает только числовое значение.',
      en: 'For labels outside the `Intl` unit list, pass localized text in `format.label`. Forms and callbacks receive only the numeric value.',
    },
    example: {
      ru: "import { DecimalField } from '@quarelle/ui'\n\n<DecimalField\n  label=\"Цена за квадратный метр\"\n  defaultValue=\"250.00\"\n  format={{ style: 'unit', label: '₽/м²' }}\n/>",
      en: "import { DecimalField } from '@quarelle/ui'\n\n<DecimalField\n  label=\"Price per square meter\"\n  defaultValue=\"250.00\"\n  format={{ style: 'unit', label: 'RUB/m²' }}\n/>",
    },
  },
  form: {
    title: { ru: 'Отправка и сброс формы', en: 'Submitting and resetting' },
    description: {
      ru: 'Для отправки всей формы используйте `onSubmit`. Вызов `requestSubmit()` передаёт текущее допустимое значение без выхода из поля. При последующем выходе может сработать `onValueCommitted`. Чтобы не отправить данные дважды, выберите один обработчик для сохранения. Щелчок по «Сбросить» возвращает `defaultValue` без подтверждения правки. В управляемом поле приложение задаёт `value` в `onReset`. Если перейти к кнопке по Tab, выход из поля подтверждает правку ещё до нажатия кнопки.',
      en: 'Use `onSubmit` to save the whole form. `requestSubmit()` submits the current valid value without moving focus. Leaving the field later can still trigger `onValueCommitted`. Save in one handler to avoid duplicate requests. Clicking Reset restores `defaultValue` without committing the edit. For a controlled field, set `value` in `onReset`. Tabbing out of the field commits a valid edit before the button is activated.',
    },
    example: {
      ru: '<Form\n  onSubmit={event => {\n    event.preventDefault()\n    save(new FormData(event.currentTarget).get(\'amount\'))\n  }}\n>\n  <DecimalField\n    name="amount"\n    label="Сумма"\n    defaultValue="12.50"\n    min="0"\n    maxFractionDigits={2}\n    required\n  />\n  <Button type="submit">Применить</Button>\n  <Button type="reset" variant="ghost">Сбросить</Button>\n</Form>',
      en: '<Form\n  onSubmit={event => {\n    event.preventDefault()\n    save(new FormData(event.currentTarget).get(\'amount\'))\n  }}\n>\n  <DecimalField\n    name="amount"\n    label="Amount"\n    defaultValue="12.50"\n    min="0"\n    maxFractionDigits={2}\n    required\n  />\n  <Button type="submit">Apply</Button>\n  <Button type="reset" variant="ghost">Reset</Button>\n</Form>',
    },
  },
  events: {
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description: {
      ru: 'При вводе, нажатии кнопок и стрелок `onValueChange` сразу передаёт новое допустимое значение. Нажмите Enter в поле или переведите фокус за пределы группы, чтобы один раз вызвать `onValueCommitted`. Escape отменяет всю правку.',
      en: 'Typing, step buttons and arrow keys report valid changes through `onValueChange`. Press Enter in the input or move focus outside the group to trigger `onValueCommitted` once. Escape undoes the entire edit.',
    },
    example: {
      ru: "import { useState } from 'react'\nimport { DecimalField } from '@quarelle/ui'\n\nfunction Editor() {\n  const [value, setValue] = useState<string | null>('12.50')\n  const [saved, save] = useState<string | null>('12.50')\n\n  return (\n    <>\n      <DecimalField\n        label=\"Масса\"\n        value={value}\n        onValueChange={setValue}\n        onValueCommitted={save}\n      />\n      <output>{JSON.stringify(value)}</output>\n      <output>{JSON.stringify(saved)}</output>\n    </>\n  )\n}",
      en: "import { useState } from 'react'\nimport { DecimalField } from '@quarelle/ui'\n\nfunction Editor() {\n  const [value, setValue] = useState<string | null>('12.50')\n  const [saved, save] = useState<string | null>('12.50')\n\n  return (\n    <>\n      <DecimalField\n        label=\"Weight\"\n        value={value}\n        onValueChange={setValue}\n        onValueCommitted={save}\n      />\n      <output>{JSON.stringify(value)}</output>\n      <output>{JSON.stringify(saved)}</output>\n    </>\n  )\n}",
    },
  },
  formatting: {
    title: { ru: 'Региональный формат', en: 'Regional format' },
    description: {
      ru: '`locale` определяет разделители групп и дробной части. Вставляйте число в формате поля. При смене локали начатая правка сохраняет исходные разделители до подтверждения.',
      en: '`locale` determines grouping and decimal separators. Paste numbers in the field’s format. An edit in progress retains its original separators until committed.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<>\n  <DecimalField label="ru-RU" locale="ru-RU" defaultValue={\'1234567.5\'} minFractionDigits={2} />\n  <DecimalField label="en-US" locale="en-US" defaultValue={\'1234567.5\'} minFractionDigits={2} />\n</>',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<>\n  <DecimalField label="ru-RU" locale="ru-RU" defaultValue={\'1234567.5\'} minFractionDigits={2} />\n  <DecimalField label="en-US" locale="en-US" defaultValue={\'1234567.5\'} minFractionDigits={2} />\n</>',
    },
  },
  currency: {
    title: { ru: 'Валюта', en: 'Currency' },
    description: {
      ru: '`currency` задаёт валюту суммы, а `locale` определяет положение знака и разделители. Для однозначного обозначения выберите `currencyDisplay="code"` внутри `format`. Поле передаёт в форму и колбэки только десятичную строку.',
      en: '`currency` identifies the currency. `locale` controls symbol placement and separators. Set `currencyDisplay` to `code` in `format` to avoid ambiguous symbols. Forms and callbacks receive only the decimal string.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<>\n  <DecimalField\n    label="ru-RU"\n    locale="ru-RU"\n    defaultValue="-1234.5"\n    format={{ style: \'currency\', currency: \'USD\' }}\n  />\n  <DecimalField\n    label="en-US"\n    locale="en-US"\n    defaultValue="-1234.5"\n    format={{ style: \'currency\', currency: \'USD\' }}\n  />\n  <DecimalField\n    label="en-US · USD"\n    locale="en-US"\n    defaultValue="-1234.5"\n    format={{ style: \'currency\', currency: \'USD\', currencyDisplay: \'code\' }}\n  />\n</>',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<>\n  <DecimalField\n    label="ru-RU"\n    locale="ru-RU"\n    defaultValue="-1234.5"\n    format={{ style: \'currency\', currency: \'USD\' }}\n  />\n  <DecimalField\n    label="en-US"\n    locale="en-US"\n    defaultValue="-1234.5"\n    format={{ style: \'currency\', currency: \'USD\' }}\n  />\n  <DecimalField\n    label="en-US · USD"\n    locale="en-US"\n    defaultValue="-1234.5"\n    format={{ style: \'currency\', currency: \'USD\', currencyDisplay: \'code\' }}\n  />\n</>',
    },
  },
  currencyPrecision: {
    title: { ru: 'Точность суммы', en: 'Currency precision' },
    description: {
      ru: 'По умолчанию шаг равен 1 для JPY, 0,01 для USD и 0,001 для KWD. `maxFractionDigits` меняет допустимую точность и стандартный шаг. Шаг можно задать отдельно через `step`. При смене валюты поле сохраняет сумму и показывает ошибку, если дробных знаков слишком много.',
      en: 'The default step is 1 for JPY, 0.01 for USD and 0.001 for KWD. `maxFractionDigits` sets the allowed precision and default step. Use `step` to override the step separately. Changing currency preserves the amount and flags excess decimal places.',
    },
    example: {
      ru: "import { DecimalField } from '@quarelle/ui'\n\n<>\n  <DecimalField label=\"JPY\" defaultValue=\"12\" format={{ style: 'currency', currency: 'JPY' }} />\n  <DecimalField label=\"USD\" defaultValue=\"12\" format={{ style: 'currency', currency: 'USD' }} />\n  <DecimalField label=\"KWD\" defaultValue=\"12\" format={{ style: 'currency', currency: 'KWD' }} />\n</>",
      en: "import { DecimalField } from '@quarelle/ui'\n\n<>\n  <DecimalField label=\"JPY\" defaultValue=\"12\" format={{ style: 'currency', currency: 'JPY' }} />\n  <DecimalField label=\"USD\" defaultValue=\"12\" format={{ style: 'currency', currency: 'USD' }} />\n  <DecimalField label=\"KWD\" defaultValue=\"12\" format={{ style: 'currency', currency: 'KWD' }} />\n</>",
    },
  },
  currencyPaste: {
    title: { ru: 'Вставка суммы', en: 'Pasting an amount' },
    description: {
      ru: 'Выделите сумму целиком и вставьте `1 234,50 ₽`, `1234,50 RUB` или `1234,50`. Поле отклонит другую валюту и сохранит исходную сумму.',
      en: 'Select the entire amount and paste `$1,234.50`, `1234.50 USD` or `1234.50`. The field rejects other currencies and keeps the original amount.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField\n  label="RUB"\n  locale="ru-RU"\n  defaultValue="12"\n  format={{ style: \'currency\', currency: \'RUB\' }}\n/>',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField\n  label="USD"\n  locale="en-US"\n  defaultValue="12"\n  format={{ style: \'currency\', currency: \'USD\' }}\n/>',
    },
  },
  percent: {
    title: { ru: 'Проценты', en: 'Percentages' },
    description: {
      ru: 'Для доли `"0.125"` выберите `format={{ style: \'percent\' }}`. Если приложение уже хранит `"12.5"`, добавьте `format={{ style: \'unit\', unit: \'percent\' }}`. Введите 15 в оба поля и нажмите Enter. Первое вернёт `"0.15"`, второе — `"15"`.',
      en: 'Use `format={{ style: \'percent\' }}` for a ratio of `"0.125"`. If the application stores `"12.5"`, add `format={{ style: \'unit\', unit: \'percent\' }}`. Enter 15 in each field and press Enter. The first returns `"0.15"`, the second returns `"15"`.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<>\n  <DecimalField\n    label="Доля"\n    defaultValue="0.125"\n    format={{ style: \'percent\' }}\n  />\n  <DecimalField\n    label="Процентное значение"\n    defaultValue="12.5"\n    format={{ style: \'unit\', unit: \'percent\' }}\n  />\n</>',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<>\n  <DecimalField\n    label="Ratio"\n    defaultValue="0.125"\n    format={{ style: \'percent\' }}\n  />\n  <DecimalField\n    label="Percentage"\n    defaultValue="12.5"\n    format={{ style: \'unit\', unit: \'percent\' }}\n  />\n</>',
    },
  },
  percentPrecision: {
    title: {
      ru: 'Шаг и точность процентов',
      en: 'Percentage step and precision',
    },
    description: {
      ru: 'Границы и шаг задаются в долях. Шаг 0,01 добавляет один процентный пункт. Точность задаётся для числа перед знаком %. Выделите всё значение и вставьте `12,50 %` или `12,50`. В обоих случаях поле вернёт `"0.1250"`.',
      en: 'Bounds and steps use ratios. A step of 0.01 adds one percentage point. Precision applies to the displayed percentage. Select the entire value and paste `12.50%` or `12.50`. Both return `"0.1250"`.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField\n  label="Ставка"\n  format={{ style: \'percent\' }}\n  defaultValue="0.125"\n  min="0"\n  max="1"\n  minFractionDigits={2}\n  maxFractionDigits={2}\n/>',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField\n  label="Rate"\n  format={{ style: \'percent\' }}\n  defaultValue="0.125"\n  min="0"\n  max="1"\n  minFractionDigits={2}\n  maxFractionDigits={2}\n/>',
    },
  },
  limits: {
    title: { ru: 'Диапазон и шаг', en: 'Range and step' },
    description: {
      ru: 'Стрелки ↑ и ↓ и кнопки изменяют число на величину шага. Последний шаг останавливается на границе. Вручную можно ввести любое допустимое значение внутри диапазона.',
      en: 'Use ↑ and ↓ or the buttons to step. The final step stops at the limit. Typed values within the range may fall between steps.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Масса" defaultValue="12" min="0" max="20" step="5" />',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="12" min="0" max="20" step="5" />',
    },
  },
  precision: {
    title: { ru: 'Точность', en: 'Precision' },
    description: {
      ru: '`minFractionDigits` дополняет отображение нулями после подтверждения. `maxFractionDigits` ограничивает ввод, включая конечные нули. При превышении лимита поле сохраняет текст для исправления.',
      en: '`minFractionDigits` pads the display after commit. `maxFractionDigits` limits typed decimal places, including trailing zeros. Excess digits remain visible for correction.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Масса" defaultValue="12.50" minFractionDigits={2} maxFractionDigits={2} />',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="12.50" minFractionDigits={2} maxFractionDigits={2} />',
    },
  },
  exactStep: {
    title: { ru: 'Шаг без округления', en: 'Exact step' },
    description: {
      ru: 'Строка сохраняет все цифры и конечные нули. Прибавьте сотую к числу за пределами безопасных целых JavaScript и вычтите её обратно без округления.',
      en: 'The string preserves every digit and trailing zero. Add one hundredth to a value beyond the JavaScript safe integer range, then subtract it again.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Масса" defaultValue="9007199254740993.01" step="0.01" />',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="9007199254740993.01" step="0.01" />',
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Длинная подпись переносится над полем. В узком поле после многоточия остаётся единица измерения. Наведите указатель или перейдите в поле клавишей Tab, чтобы увидеть полное значение. При редактировании строка прокручивается за кареткой. Нажмите плюс или минус, чтобы увидеть последние разряды после шага.',
      en: 'Long labels wrap above the field. A narrow field keeps the unit after the ellipsis. Hover or tab into the field to see the full value. While editing, the text scrolls with the caret. Press plus or minus to see the last digits after a step.',
    },
    example: {
      ru: "import { DecimalField } from '@quarelle/ui'\n\n<div style={{ width: 184, maxWidth: '100%' }}>\n  <DecimalField\n    label=\"Стоимость квадратного метра помещения\"\n    defaultValue=\"123456789012345.00\"\n    format={{ style: 'unit', label: '₽/м²' }}\n  />\n</div>",
      en: "import { DecimalField } from '@quarelle/ui'\n\n<div style={{ width: 184, maxWidth: '100%' }}>\n  <DecimalField\n    label=\"Price per square meter of floor space\"\n    defaultValue=\"123456789012345.00\"\n    format={{ style: 'unit', label: 'RUB/m²' }}\n  />\n</div>",
    },
  },
  required: {
    title: { ru: 'Обязательное поле', en: 'Required field' },
    description: {
      ru: 'Пустое поле блокирует отправку формы. Нажмите Enter, чтобы увидеть ошибку, затем введите число. Без кнопок шага значение по-прежнему можно менять стрелками.',
      en: 'An empty field blocks form submission. Press Enter to see the error, then type a number. Arrow keys still work when the step buttons are hidden.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Масса" required showStepper={false} />',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" required showStepper={false} />',
    },
  },
  invalid: {
    title: { ru: 'Ошибка', en: 'Invalid value' },
    description: {
      ru: 'При вводе за пределами диапазона поле показывает ошибку после Enter или выхода из группы. Пока число вне диапазона, ошибка остаётся видимой. Она исчезнет сразу после исправления. Escape отменяет правку. Для ошибки приложения задайте `invalid` и свяжите сообщение с полем через `aria-describedby`.',
      en: 'Enter a value outside the range and press Enter or leave the group to see the error. The error stays visible until the number is in range. Press Escape to cancel the edit. For an application error, set `invalid` and link the message with `aria-describedby`.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Масса" defaultValue="20" max="12" />',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="20" max="12" />',
    },
  },
  readOnly: {
    title: { ru: 'Только для чтения', en: 'Read only' },
    description: {
      ru: 'Значение доступно для выделения и копирования. Кнопки и стрелки не меняют число.',
      en: 'The value can be selected and copied. Buttons and arrow keys cannot change it.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Масса" defaultValue="12.50" readOnly />',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="12.50" readOnly />',
    },
  },
  disabled: {
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description: {
      ru: 'Поле пропускается при обходе клавишей Tab и исключается из данных формы.',
      en: 'Tab skips the field and the form omits its value.',
    },
    example: {
      ru: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Масса" defaultValue="12.50" disabled />',
      en: 'import { DecimalField } from \'@quarelle/ui\'\n\n<DecimalField label="Weight" defaultValue="12.50" disabled />',
    },
  },
} satisfies DocsStates

export const api = {
  DecimalField: {
    ...numericApi,
    format: [
      'Для единиц выберите style «unit» с идентификатором unit или своей подписью label. Для долей укажите style «percent». Для денежных сумм укажите style «currency», трёхбуквенный код currency и при необходимости currencyDisplay («symbol» или «code»).',
      'For measurements use style unit with a unit identifier or custom label. For ratios use style percent. For currency set style to currency, currency to a three-letter code and optionally currencyDisplay to symbol or code.',
    ],
    minFractionDigits: [
      'Минимум дробных знаков при отображении. По умолчанию 0 или точность валюты.',
      'Minimum displayed decimal places. Defaults to zero or the currency precision.',
    ],
    maxFractionDigits: [
      'Допустимое число дробных знаков, включая конечные нули. По умолчанию ограничено только для валюты.',
      'Maximum decimal places including trailing zeros. Defaults to the currency precision for money and unlimited otherwise.',
    ],
    step: [
      'Для процентов шаг по умолчанию равен 0.01. Для валюты шаг равен единице последнего разрешённого разряда. Для остальных значений шаг по умолчанию равен 1 при целых и 0.1 при одном знаке.',
      'For percentages, defaults to 0.01. For currency, defaults to one unit of the last allowed decimal place. Otherwise defaults to 1 for integers and 0.1 for one decimal place.',
      '0.01',
    ],
  },
} satisfies ApiSections
