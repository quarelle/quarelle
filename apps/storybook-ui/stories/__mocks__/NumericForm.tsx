import { useState } from 'react'
import { Button, DecimalField, Form, NumberField } from '@quarelle/ui'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { storyCaption } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'

export function NumericForm({ decimal = false }: { decimal?: boolean }) {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [submitted, setSubmitted] = useState<string>()
  const props = { name: 'amount', lang, required: true }
  return (
    <UiCanvas>
      <Form
        style={{ display: 'grid', gap: 12, width: 300, maxWidth: '100%' }}
        onSubmit={event => {
          event.preventDefault()
          setSubmitted(String(new FormData(event.currentTarget).get('amount')))
        }}
        onReset={() => setSubmitted(undefined)}
      >
        {decimal ? (
          <DecimalField
            {...props}
            label={ru ? 'Сумма' : 'Amount'}
            defaultValue="12.50"
            min="0"
            maxFractionDigits={2}
          />
        ) : (
          <NumberField
            {...props}
            label={ru ? 'Количество' : 'Quantity'}
            defaultValue={12}
            min={0}
            maxFractionDigits={0}
          />
        )}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Button type="submit">{ru ? 'Применить' : 'Apply'}</Button>
          <Button type="reset" variant="ghost">
            {ru ? 'Сбросить' : 'Reset'}
          </Button>
        </div>
        <output style={storyCaption}>
          {ru ? 'Отправлено' : 'Submitted'} · {submitted ?? '—'}
        </output>
      </Form>
    </UiCanvas>
  )
}
