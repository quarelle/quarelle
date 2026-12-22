import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsStates, DocsTranslation } from './DocsText'
import { numericApi } from './__mocks__/numericApi'

const costExample = (ru: boolean) => `import { useState } from 'react'
import { NumberField } from '@quarelle/ui'

const unitPrice = 100
const money = new Intl.NumberFormat('${ru ? 'ru-RU' : 'en-US'}', {
  style: 'currency',
  currency: '${ru ? 'RUB' : 'USD'}',
  maximumFractionDigits: 0,
})

function total(count: number | null) {
  return count === null ? '—' : money.format(count * unitPrice)
}

function Order() {
  const [quantity, setQuantity] = useState<number | null>(2)
  const [confirmed, setConfirmed] = useState<number | null>(2)

  return (
    <>
      <NumberField
        label="${ru ? 'Количество' : 'Quantity'}"
        min={0}
        max={9999}
        maxFractionDigits={0}
        value={quantity}
        onValueChange={setQuantity}
        onValueCommitted={setConfirmed}
      />
      <p>${ru ? 'Цена за штуку' : 'Unit price'} · {money.format(unitPrice)}</p>
      <p>${ru ? 'Предварительная стоимость' : 'Estimated total'} · <output>{total(quantity)}</output></p>
      <p>${ru ? 'Подтверждённая стоимость' : 'Confirmed total'} · <output>{total(confirmed)}</output></p>
    </>
  )
}`

export const copy = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'NumberField позволяет вводить число с клавиатуры или изменять его с заданным шагом.',
    en: 'NumberField accepts typed numbers and lets users adjust them by a step.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Количество" defaultValue={12} />'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} />'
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
      ru: "import { NumberField } from '@quarelle/ui'\n\n<NumberField\n  label=\"Масса\"\n  defaultValue={12}\n  format={{ style: 'unit', unit: 'kilogram' }}\n/>",
      en: "import { NumberField } from '@quarelle/ui'\n\n<NumberField\n  label=\"Weight\"\n  defaultValue={12}\n  format={{ style: 'unit', unit: 'kilogram' }}\n/>",
    },
  },
  customUnit: {
    title: { ru: 'Своя единица измерения', en: 'Custom unit' },
    description: {
      ru: 'Если в `Intl` нет нужного обозначения, передайте его через `format.label`. Приложение отвечает за перевод подписи. В форму и обработчики попадает только числовое значение.',
      en: 'For labels outside the `Intl` unit list, pass localized text in `format.label`. Forms and callbacks receive only the numeric value.',
    },
    example: {
      ru: "import { NumberField } from '@quarelle/ui'\n\n<NumberField\n  label=\"Количество\"\n  defaultValue={12}\n  format={{ style: 'unit', label: 'шт.' }}\n/>",
      en: "import { NumberField } from '@quarelle/ui'\n\n<NumberField\n  label=\"Quantity\"\n  defaultValue={12}\n  format={{ style: 'unit', label: 'pcs' }}\n/>",
    },
  },
  form: {
    title: { ru: 'Отправка и сброс формы', en: 'Submitting and resetting' },
    description: {
      ru: 'Для отправки всей формы используйте `onSubmit`. Вызов `requestSubmit()` передаёт текущее допустимое значение без выхода из поля. При последующем выходе может сработать `onValueCommitted`. Чтобы не отправить данные дважды, выберите один обработчик для сохранения. Щелчок по «Сбросить» возвращает `defaultValue` без подтверждения правки. В управляемом поле приложение задаёт `value` в `onReset`. Если перейти к кнопке по Tab, выход из поля подтверждает правку ещё до нажатия кнопки.',
      en: 'Use `onSubmit` to save the whole form. `requestSubmit()` submits the current valid value without moving focus. Leaving the field later can still trigger `onValueCommitted`. Save in one handler to avoid duplicate requests. Clicking Reset restores `defaultValue` without committing the edit. For a controlled field, set `value` in `onReset`. Tabbing out of the field commits a valid edit before the button is activated.',
    },
    example: {
      ru: '<Form\n  onSubmit={event => {\n    event.preventDefault()\n    save(new FormData(event.currentTarget).get(\'amount\'))\n  }}\n>\n  <NumberField\n    name="amount"\n    label="Количество"\n    defaultValue={12}\n    min={0}\n    maxFractionDigits={0}\n    required\n  />\n  <Button type="submit">Применить</Button>\n  <Button type="reset" variant="ghost">Сбросить</Button>\n</Form>',
      en: '<Form\n  onSubmit={event => {\n    event.preventDefault()\n    save(new FormData(event.currentTarget).get(\'amount\'))\n  }}\n>\n  <NumberField\n    name="amount"\n    label="Quantity"\n    defaultValue={12}\n    min={0}\n    maxFractionDigits={0}\n    required\n  />\n  <Button type="submit">Apply</Button>\n  <Button type="reset" variant="ghost">Reset</Button>\n</Form>',
    },
  },
  events: {
    title: { ru: 'Ввод и подтверждение', en: 'Editing and committing' },
    description: {
      ru: 'Нажмите «+» три раза. Предварительная стоимость вырастет с 200 до 500 ₽, а подтверждённая останется прежней. Нажмите Enter в поле или переведите фокус за его пределы, чтобы подтвердить количество. Escape отменяет всю серию изменений.',
      en: 'Press + three times. The estimated total rises from $200 to $500 while the confirmed total stays at $200. Press Enter in the input or move focus outside the group to confirm. Escape undoes the entire edit.',
    },
    example: { ru: costExample(true), en: costExample(false) },
  },
  formatting: {
    title: { ru: 'Региональный формат', en: 'Regional format' },
    description: {
      ru: '`locale` определяет разделители групп и дробной части. Вставляйте число в формате поля. При смене локали начатая правка сохраняет исходные разделители до подтверждения.',
      en: '`locale` determines grouping and decimal separators. Paste numbers in the field’s format. An edit in progress retains its original separators until committed.',
    },
    example: {
      ru: 'import { NumberField } from \'@quarelle/ui\'\n\n<>\n  <NumberField label="ru-RU" locale="ru-RU" defaultValue={1234567.5} minFractionDigits={2} />\n  <NumberField label="en-US" locale="en-US" defaultValue={1234567.5} minFractionDigits={2} />\n</>',
      en: 'import { NumberField } from \'@quarelle/ui\'\n\n<>\n  <NumberField label="ru-RU" locale="ru-RU" defaultValue={1234567.5} minFractionDigits={2} />\n  <NumberField label="en-US" locale="en-US" defaultValue={1234567.5} minFractionDigits={2} />\n</>',
    },
  },
  percent: {
    title: { ru: 'Проценты', en: 'Percentages' },
    description: {
      ru: "Для доли `0.125` выберите `format={{ style: 'percent' }}`. Если приложение уже хранит `12.5`, добавьте `format={{ style: 'unit', unit: 'percent' }}`. Введите 15 в оба поля и нажмите Enter. Первое вернёт `0.15`, второе — `15`.",
      en: "Use `format={{ style: 'percent' }}` for a ratio of `0.125`. If the application stores `12.5`, add `format={{ style: 'unit', unit: 'percent' }}`. Enter 15 in each field and press Enter. The first returns `0.15`, the second returns `15`.",
    },
    example: {
      ru: "import { NumberField } from '@quarelle/ui'\n\n<>\n  <NumberField\n    label=\"Доля\"\n    defaultValue={0.125}\n    format={{ style: 'percent' }}\n  />\n  <NumberField\n    label=\"Процентное значение\"\n    defaultValue={12.5}\n    format={{ style: 'unit', unit: 'percent' }}\n  />\n</>",
      en: "import { NumberField } from '@quarelle/ui'\n\n<>\n  <NumberField\n    label=\"Ratio\"\n    defaultValue={0.125}\n    format={{ style: 'percent' }}\n  />\n  <NumberField\n    label=\"Percentage\"\n    defaultValue={12.5}\n    format={{ style: 'unit', unit: 'percent' }}\n  />\n</>",
    },
  },
  percentPrecision: {
    title: {
      ru: 'Шаг и точность процентов',
      en: 'Percentage step and precision',
    },
    description: {
      ru: 'Границы и шаг задаются в долях. Шаг 0,01 добавляет один процентный пункт. Точность задаётся для числа перед знаком %. Выделите всё значение и вставьте `12,50 %` или `12,50`. В обоих случаях поле вернёт `0.125`.',
      en: 'Bounds and steps use ratios. A step of 0.01 adds one percentage point. Precision applies to the displayed percentage. Select the entire value and paste `12.50%` or `12.50`. Both return `0.125`.',
    },
    example: {
      ru: "import { NumberField } from '@quarelle/ui'\n\n<NumberField\n  label=\"Ставка\"\n  format={{ style: 'percent' }}\n  defaultValue={0.125}\n  min={0}\n  max={1}\n  minFractionDigits={2}\n  maxFractionDigits={2}\n/>",
      en: "import { NumberField } from '@quarelle/ui'\n\n<NumberField\n  label=\"Rate\"\n  format={{ style: 'percent' }}\n  defaultValue={0.125}\n  min={0}\n  max={1}\n  minFractionDigits={2}\n  maxFractionDigits={2}\n/>",
    },
  },
  limits: {
    title: { ru: 'Диапазон и шаг', en: 'Range and step' },
    description: {
      ru: 'Стрелки ↑ и ↓ и кнопки изменяют число на величину шага. Последний шаг останавливается на границе. Вручную можно ввести любое допустимое значение внутри диапазона.',
      en: 'Use ↑ and ↓ or the buttons to step. The final step stops at the limit. Typed values within the range may fall between steps.',
    },
    example: {
      ru: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Количество" defaultValue={12} min={0} max={20} step={5} />',
      en: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} min={0} max={20} step={5} />',
    },
  },
  precision: {
    title: { ru: 'Точность', en: 'Precision' },
    description: {
      ru: '`minFractionDigits` дополняет отображение нулями после подтверждения. `maxFractionDigits` ограничивает ввод, включая конечные нули. При превышении лимита поле сохраняет текст для исправления.',
      en: '`minFractionDigits` pads the display after commit. `maxFractionDigits` limits typed decimal places, including trailing zeros. Excess digits remain visible for correction.',
    },
    example: {
      ru: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Количество" defaultValue={12} minFractionDigits={2} maxFractionDigits={2} />',
      en: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} minFractionDigits={2} maxFractionDigits={2} />',
    },
  },
  integer: {
    title: { ru: 'Целые числа', en: 'Whole numbers' },
    description: {
      ru: 'Задайте `maxFractionDigits={0}`, чтобы принимать только целые числа. Шаг 1 сам по себе допускает дроби. Значения с потерей точности можно редактировать в DecimalField.',
      en: 'Set `maxFractionDigits={0}` to accept whole numbers only. A step of 1 still allows fractions. Use DecimalField for values that would lose precision.',
    },
    example: {
      ru: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Количество" defaultValue={12} maxFractionDigits={0} />',
      en: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} maxFractionDigits={0} />',
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Длинная подпись переносится над полем. В узком поле после многоточия остаётся единица измерения. Наведите указатель или перейдите в поле клавишей Tab, чтобы увидеть полное значение. При редактировании строка прокручивается за кареткой. Нажмите плюс или минус, чтобы увидеть последние разряды после шага.',
      en: 'Long labels wrap above the field. A narrow field keeps the unit after the ellipsis. Hover or tab into the field to see the full value. While editing, the text scrolls with the caret. Press plus or minus to see the last digits after a step.',
    },
    example: {
      ru: "import { NumberField } from '@quarelle/ui'\n\n<div style={{ width: 184, maxWidth: '100%' }}>\n  <NumberField\n    label=\"Масса груза вместе с упаковкой\"\n    defaultValue={123456789012345}\n    format={{ style: 'unit', unit: 'kilogram' }}\n  />\n</div>",
      en: "import { NumberField } from '@quarelle/ui'\n\n<div style={{ width: 184, maxWidth: '100%' }}>\n  <NumberField\n    label=\"Shipment weight including packaging\"\n    defaultValue={123456789012345}\n    format={{ style: 'unit', unit: 'kilogram' }}\n  />\n</div>",
    },
  },
  required: {
    title: { ru: 'Обязательное поле', en: 'Required field' },
    description: {
      ru: 'Пустое поле блокирует отправку формы. Нажмите Enter, чтобы увидеть ошибку, затем введите число. Без кнопок шага значение по-прежнему можно менять стрелками.',
      en: 'An empty field blocks form submission. Press Enter to see the error, then type a number. Arrow keys still work when the step buttons are hidden.',
    },
    example: {
      ru: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Количество" required showStepper={false} />',
      en: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" required showStepper={false} />',
    },
  },
  invalid: {
    title: { ru: 'Ошибка', en: 'Invalid value' },
    description: {
      ru: 'При вводе за пределами диапазона поле показывает ошибку после Enter или выхода из группы. Пока число вне диапазона, ошибка остаётся видимой. Она исчезнет сразу после исправления. Escape отменяет правку. Для ошибки приложения задайте `invalid` и свяжите сообщение с полем через `aria-describedby`.',
      en: 'Enter a value outside the range and press Enter or leave the group to see the error. The error stays visible until the number is in range. Press Escape to cancel the edit. For an application error, set `invalid` and link the message with `aria-describedby`.',
    },
    example: {
      ru: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Количество" defaultValue={20} max={12} />',
      en: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={20} max={12} />',
    },
  },
  readOnly: {
    title: { ru: 'Только для чтения', en: 'Read only' },
    description: {
      ru: 'Значение доступно для выделения и копирования. Кнопки и стрелки не меняют число.',
      en: 'The value can be selected and copied. Buttons and arrow keys cannot change it.',
    },
    example: {
      ru: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Количество" defaultValue={12} readOnly />',
      en: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} readOnly />',
    },
  },
  disabled: {
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description: {
      ru: 'Поле пропускается при обходе клавишей Tab и исключается из данных формы.',
      en: 'Tab skips the field and the form omits its value.',
    },
    example: {
      ru: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Количество" defaultValue={12} disabled />',
      en: 'import { NumberField } from \'@quarelle/ui\'\n\n<NumberField label="Quantity" defaultValue={12} disabled />',
    },
  },
} satisfies DocsStates

export const api = { NumberField: numericApi } satisfies ApiSections
