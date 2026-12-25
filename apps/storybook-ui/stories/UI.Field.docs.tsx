import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'

import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Field.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const compositionExample = `import { Package } from 'lucide-react'
import { Field } from '@quarelle/ui'

<Field
  aria-label="Quantity"
  defaultValue="12"
  start={<Package size={16} aria-hidden />}
  end="1 to 99"
/>`

const actionsExample = `import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Field, IconButton } from '@quarelle/ui'

function Quantity() {
  const [value, setValue] = useState('12')
  const count = Number(value)
  const valid = /^[1-9]\\d?$/.test(value)
  return (
    <Field
      aria-label="Quantity"
      inputMode="numeric"
      value={value}
      onChange={event => setValue(event.currentTarget.value)}
      end={
        <>
          <IconButton
            label="Decrease quantity"
            shape="square"
            size="compact"
            disabled={!valid || count <= 1}
            onClick={() => setValue(String(count - 1))}
          >
            <Minus />
          </IconButton>
          <IconButton
            label="Increase quantity"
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
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'A text field lets people enter or edit a single line of text.',
  },
  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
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
    ru: guide.description('Доступность'),
    en: 'Provide a visible label or an accessible name via `aria-label`. Link each invalid input to its message with `aria-describedby`. Keep any existing hint ID in the list.',
  },
} satisfies Record<string, DocsTranslation>
export const states = {
  label: guide.state({
    title: { ru: 'Подпись', en: 'Label' },
    description:
      'A label stays visible as you type. Click it to focus the field.',
    example: labelExample('Quantity', '1 to 99'),
  }),
  composition: guide.state({
    title: { ru: 'Значок и подсказка', en: 'Icon and hint' },
    description:
      'Place an icon at the start and a short range hint at the end. Use NumberField or DecimalField for a unit next to the number.',
    example: compositionExample,
  }),
  actions: guide.state({
    title: { ru: 'Действия в поле', en: 'Field actions' },
    description:
      'The buttons change the quantity one unit at a time. Set the availability of each action separately. `readOnly` and `disabled` affect only the input, so help or copy actions can remain available.',
    example: actionsExample,
  }),
  controlled: guide.state({
    title: { ru: 'Управляемое значение', en: 'Controlled value' },
    description:
      'Keep the value in application state when another part of the form depends on it. Use `defaultValue` to set just the initial value.',
    example: controlledExample('Quantity'),
  }),
  overflow: guide.state({
    title: { ru: 'Длинная подпись и значение', en: 'Long labels and values' },
    description:
      'Let the external label wrap above the field. If the value is clipped, focus the field and press End or Home to move to either end. You can select and copy the entire value.',
    example:
      "import { useId } from 'react'\nimport { Field } from '@quarelle/ui'\n\nfunction ReportName() {\n  const id = useId()\n  return (\n    <div style={{ display: 'grid', maxWidth: 150, overflowWrap: 'anywhere' }}>\n      <label htmlFor={id}>Title of the report for publication</label>\n      <Field\n        id={id}\n        defaultValue=\"Consolidated receipts report for the first half of the year\"\n      />\n    </div>\n  )\n}",
  }),
  invalid: guide.state({
    title: { ru: 'Ошибка ввода', en: 'Validation error' },
    description:
      '`invalid` highlights the field and sets `aria-invalid`. Use HTML constraints to block `Form` submission. Here `required` and `pattern` allow whole numbers from 1 to 99.',
    example: invalidExample(
      'Quantity',
      'Enter a number from 1 to 99 without decimals.',
    ),
  }),
  compact: guide.state({
    title: { ru: 'Ошибка в одну строку', en: 'Single-line error' },
    description:
      'Use `compact` when row height is limited. Hover, tab to the message or touch and hold it for half a second to read the full text. Press Esc to dismiss the tooltip.',
    example: invalidExample(
      'Quantity',
      'Enter a number from 1 to 99 without decimals.',
      true,
    ),
  }),
  readOnly: guide.state({
    title: { ru: 'Только для чтения', en: 'Read only' },
    description:
      'Tab focuses the field without showing an insertion caret. People can select and copy the value, which is included in form submission.',
    example:
      'import { Field } from \'@quarelle/ui\'\n\n<Field aria-label="Quantity" name="quantity" defaultValue="12" readOnly />',
  }),
  disabled: guide.state({
    title: { ru: 'Недоступное поле', en: 'Disabled field' },
    description:
      'Disable the field when its value does not apply. Tab skips it and the browser excludes it from form submission.',
    example:
      'import { Field } from \'@quarelle/ui\'\n\n<Field aria-label="Quantity" name="quantity" defaultValue="12" disabled />',
  }),
} satisfies DocsStates

export const api = uiPages.Field
