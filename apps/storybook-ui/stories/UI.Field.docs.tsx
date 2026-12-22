import { Source } from '@storybook/addon-docs/blocks'
import type { ApiSections } from './DocsApi'
import type { DocsStates, DocsTranslation } from './DocsText'

const compositionExample = (
  ru: boolean,
) => `import { Package } from 'lucide-react'
import { Field } from '@quarelle/ui'

<Field
  aria-label="${ru ? 'Количество' : 'Quantity'}"
  defaultValue="12"
  start={<Package size={16} aria-hidden />}
  end="${ru ? 'От 1 до 99' : '1 to 99'}"
/>`

const actionsExample = (ru: boolean) => `import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Field, IconButton } from '@quarelle/ui'

function Quantity() {
  const [value, setValue] = useState('12')
  const count = Number(value)
  const valid = /^[1-9]\\d?$/.test(value)
  return (
    <Field
      aria-label="${ru ? 'Количество' : 'Quantity'}"
      inputMode="numeric"
      value={value}
      onChange={event => setValue(event.currentTarget.value)}
      end={
        <>
          <IconButton
            label="${ru ? 'Уменьшить количество' : 'Decrease quantity'}"
            shape="square"
            size="compact"
            disabled={!valid || count <= 1}
            onClick={() => setValue(String(count - 1))}
          >
            <Minus />
          </IconButton>
          <IconButton
            label="${ru ? 'Увеличить количество' : 'Increase quantity'}"
            shape="square"
            size="compact"
            disabled={!valid || count >= 99}
            onClick={() => setValue(String(count + 1))}
          >
            <Plus />
          </IconButton>
        </>
      }
    />
  )
}`

const labelExample = (
  label: string,
  hint: string,
) => `import { useId } from 'react'
import { Field } from '@quarelle/ui'

function Quantity() {
  const id = useId()
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <label htmlFor={id}>${label}</label>
      <Field id={id} inputMode="numeric" placeholder="${hint}" />
    </div>
  )
}`

const controlledExample = (label: string) => `import { useState } from 'react'
import { Field } from '@quarelle/ui'

function Quantity() {
  const [value, setValue] = useState('12')
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <Field aria-label="${label}" inputMode="numeric"
        value={value} onChange={event => setValue(event.currentTarget.value)} />
      <output>${label}: {value}</output>
    </div>
  )
}`

const invalidExample = (
  label: string,
  message: string,
  compact = false,
) => `import { useId, useState } from 'react'
import { Field, FieldError } from '@quarelle/ui'

function Quantity() {
  const id = useId()
  const [value, setValue] = useState('100')
  const invalid = !/^[1-9]\\d?$/.test(value)

  return (
    <div style={{ display: 'grid', gap: 4, width: 224 }}>
      <Field
        aria-label="${label}"
        inputMode="numeric"
        value={value}
        onChange={event => setValue(event.currentTarget.value)}
        required
        pattern="[1-9][0-9]?"
        invalid={invalid}
        aria-describedby={invalid ? id : undefined}
      />
      {invalid && (
        <FieldError id={id} role="alert"${compact ? ' compact' : ''}>
          ${message}
        </FieldError>
      )}
    </div>
  )
}`

export const fieldDocs = {
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Поле ввода позволяет ввести или изменить однострочное значение.',
    en: 'A text field lets people enter or edit a single line of text.',
  },
  example: {
    ru: (
      <Source
        language="tsx"
        code={
          'import { Field } from \'@quarelle/ui\'\n\n<Field aria-label="Количество" inputMode="numeric" placeholder="От 1 до 99" />'
        }
      />
    ),
    en: (
      <Source
        language="tsx"
        code={
          'import { Field } from \'@quarelle/ui\'\n\n<Field aria-label="Quantity" inputMode="numeric" placeholder="1 to 99" />'
        }
      />
    ),
  },
  accessibilityText: {
    ru: 'Дайте полю видимую подпись или доступное имя через `aria-label`. Свяжите сообщение с каждым ошибочным полем через `aria-describedby`. Если у поля есть постоянная подсказка, сохраните её ID в списке.',
    en: 'Provide a visible label or an accessible name via `aria-label`. Link each invalid input to its message with `aria-describedby`. Keep any existing hint ID in the list.',
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  label: {
    title: { ru: 'Подпись', en: 'Label' },
    description: {
      ru: 'Подпись остаётся видимой после ввода. Нажмите на неё, чтобы перевести фокус в поле.',
      en: 'A label stays visible as you type. Click it to focus the field.',
    },
    example: {
      ru: labelExample('Количество', 'От 1 до 99'),
      en: labelExample('Quantity', '1 to 99'),
    },
  },
  composition: {
    title: { ru: 'Значок и подсказка', en: 'Icon and hint' },
    description: {
      ru: 'Поместите значок в начале поля, а короткую подсказку о допустимом диапазоне — у правого края. Для единицы рядом с числом используйте NumberField или DecimalField.',
      en: 'Place an icon at the start and a short range hint at the end. Use NumberField or DecimalField for a unit next to the number.',
    },
    example: { ru: compositionExample(true), en: compositionExample(false) },
  },
  actions: {
    title: { ru: 'Действия в поле', en: 'Field actions' },
    description: {
      ru: 'Кнопки позволяют менять количество с шагом в одну единицу. Доступность каждой кнопки задавайте отдельно. Свойства `readOnly` и `disabled` действуют только на ввод, поэтому подсказку или копирование можно оставить доступными.',
      en: 'The buttons change the quantity one unit at a time. Set the availability of each action separately. `readOnly` and `disabled` affect only the input, so help or copy actions can remain available.',
    },
    example: { ru: actionsExample(true), en: actionsExample(false) },
  },
  controlled: {
    title: { ru: 'Управляемое значение', en: 'Controlled value' },
    description: {
      ru: 'Если от введённого значения зависит другая часть формы, храните его в состоянии приложения. Для начального значения без синхронизации достаточно `defaultValue`.',
      en: 'Keep the value in application state when another part of the form depends on it. Use `defaultValue` to set just the initial value.',
    },
    example: {
      ru: controlledExample('Количество'),
      en: controlledExample('Quantity'),
    },
  },
  overflow: {
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description: {
      ru: 'Разрешите внешней подписи переноситься над полем. Если значение обрезано, переведите фокус в поле и нажмите End или Home, чтобы перейти к концу или началу строки. Выделить и скопировать можно весь текст.',
      en: 'Let the external label wrap above the field. If the value is clipped, focus the field and press End or Home to move to either end. You can select and copy the entire value.',
    },
    example: {
      ru: "import { useId } from 'react'\nimport { Field } from '@quarelle/ui'\n\nfunction ReportName() {\n  const id = useId()\n  return (\n    <div style={{ display: 'grid', maxWidth: 150, overflowWrap: 'anywhere' }}>\n      <label htmlFor={id}>Название отчёта для публикации</label>\n      <Field\n        id={id}\n        defaultValue=\"Сводный отчёт по поступлениям за первое полугодие\"\n      />\n    </div>\n  )\n}",
      en: "import { useId } from 'react'\nimport { Field } from '@quarelle/ui'\n\nfunction ReportName() {\n  const id = useId()\n  return (\n    <div style={{ display: 'grid', maxWidth: 150, overflowWrap: 'anywhere' }}>\n      <label htmlFor={id}>Title of the report for publication</label>\n      <Field\n        id={id}\n        defaultValue=\"Consolidated receipts report for the first half of the year\"\n      />\n    </div>\n  )\n}",
    },
  },
  invalid: {
    title: { ru: 'Ошибка ввода', en: 'Validation error' },
    description: {
      ru: '`invalid` выделяет поле и задаёт `aria-invalid`. Чтобы некорректное значение блокировало отправку `Form`, задайте ограничения HTML. Здесь `required` и `pattern` допускают целые числа от 1 до 99.',
      en: '`invalid` highlights the field and sets `aria-invalid`. Use HTML constraints to block `Form` submission. Here `required` and `pattern` allow whole numbers from 1 to 99.',
    },
    example: {
      ru: invalidExample(
        'Количество',
        'Введите число от 1 до 99 без дробной части.',
      ),
      en: invalidExample(
        'Quantity',
        'Enter a number from 1 to 99 without decimals.',
      ),
    },
  },
  compact: {
    title: { ru: 'Ошибка в одну строку', en: 'Single-line error' },
    description: {
      ru: 'Когда высота строки ограничена, включите `compact`. Чтобы прочитать обрезанное сообщение целиком, наведите на него указатель, перейдите к нему клавишей Tab или удерживайте текст полсекунды. Esc закроет подсказку.',
      en: 'Use `compact` when row height is limited. Hover, tab to the message or touch and hold it for half a second to read the full text. Press Esc to dismiss the tooltip.',
    },
    example: {
      ru: invalidExample(
        'Количество',
        'Введите число от 1 до 99 без дробной части.',
        true,
      ),
      en: invalidExample(
        'Quantity',
        'Enter a number from 1 to 99 without decimals.',
        true,
      ),
    },
  },
  readOnly: {
    title: { ru: 'Только для чтения', en: 'Read only' },
    description: {
      ru: 'По Tab поле получает фокус без каретки ввода. Значение можно выделить и скопировать, оно отправляется вместе с формой.',
      en: 'Tab focuses the field without showing an insertion caret. People can select and copy the value, which is included in form submission.',
    },
    example: {
      ru: 'import { Field } from \'@quarelle/ui\'\n\n<Field aria-label="Количество" name="quantity" defaultValue="12" readOnly />',
      en: 'import { Field } from \'@quarelle/ui\'\n\n<Field aria-label="Quantity" name="quantity" defaultValue="12" readOnly />',
    },
  },
  disabled: {
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description: {
      ru: 'Если значение сейчас неприменимо, отключите поле. Tab пропустит его, а браузер исключит значение из отправки формы.',
      en: 'Disable the field when its value does not apply. Tab skips it and the browser excludes it from form submission.',
    },
    example: {
      ru: 'import { Field } from \'@quarelle/ui\'\n\n<Field aria-label="Количество" name="quantity" defaultValue="12" disabled />',
      en: 'import { Field } from \'@quarelle/ui\'\n\n<Field aria-label="Quantity" name="quantity" defaultValue="12" disabled />',
    },
  },
} satisfies DocsStates
export const api = {
  Field: {
    start: ['Содержимое перед вводом.', 'Content before the input.'],
    end: ['Содержимое после ввода.', 'Content after the input.'],
    value: [
      'Текст управляемого поля. Field не принимает `children`.',
      'Controlled input text. Field does not accept `children`.',
    ],
    defaultValue: [
      'Начальное значение неуправляемого поля.',
      'Initial uncontrolled value.',
    ],
    onChange: [
      'Получает событие при изменении значения.',
      'Receives the change event when the value changes.',
    ],
    placeholder: ['Подсказка в пустом поле.', 'Hint shown when empty.'],
    readOnly: [
      'Сохраняет фокус и возможность копировать текст.',
      'Allows focus and copying but prevents editing.',
      'false',
    ],
    disabled: [
      'Исключает поле из обхода и отправки формы.',
      'Excludes the field from tab order and form submission.',
      'false',
    ],
    invalid: [
      'Выделяет ошибку рамкой и задаёт aria-invalid. Для блокировки отправки используйте ограничения HTML или setCustomValidity.',
      'Shows an error border and sets aria-invalid. Use HTML constraints or setCustomValidity to block submission.',
      'false',
    ],
    'aria-label': [
      'Доступное имя без видимой подписи.',
      'Accessible name when no visible label is present.',
    ],
    'aria-describedby': [
      'Идентификаторы подсказок и ошибки через пробел.',
      'Space-separated IDs of hints and errors.',
    ],
    render: [
      'Элемент, который передаёт свойства и ref полю ввода.',
      'Element that forwards props and the ref to the input.',
      '<input />',
    ],
  },
  FieldError: {
    children: ['Сообщение об ошибке.', 'Validation message.'],
    compact: [
      'Умещает ошибку в одну строку. Подсказка появляется только при обрезке.',
      'Limits the message to one line and shows a tooltip only when clipped.',
      'false',
    ],
    id: [
      'Идентификатор для связи с полями.',
      'ID referenced by the affected fields.',
    ],
    role: [
      'Для объявления новой ошибки укажите alert.',
      'Use alert to announce a new error.',
    ],
  },
} satisfies ApiSections
