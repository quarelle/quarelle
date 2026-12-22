import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Checkbox, TextField } from '@quarelle/ui'
import { useAsyncAction } from '../__mocks__/asyncAction'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { storyCaption } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Standards/Accessibility',
  id: 'tessera-ui-kit-standards-accessibility',
  parameters: noControls(),
} satisfies Meta
export default meta

function Report() {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [chart, setChart] = useState(false)
  const [report, setReport] = useState<{ name: string; chart: boolean }>()
  const request = useAsyncAction()
  const result =
    report &&
    (ru
      ? `Готов отчёт «${report.name}»${report.chart ? ' с графиком' : ''}.`
      : `Report “${report.name}” is ready${report.chart ? ' with a chart' : ''}.`)
  return (
    <UiCanvas>
      <form
        lang={lang}
        style={{
          display: 'grid',
          width: 320,
          maxWidth: '100%',
          gap: 12,
          gridTemplateColumns: 'minmax(0,1fr)',
        }}
        onSubmit={event => {
          event.preventDefault()
          if (request.pending) return
          const data = new FormData(event.currentTarget)
          setReport({ name: String(data.get('name')), chart })
          request.onClick()
        }}
      >
        <TextField
          name="name"
          lang={lang}
          label={ru ? 'Название отчёта' : 'Report name'}
          description={
            ru
              ? 'Название появится на первой странице.'
              : 'The name appears on the first page.'
          }
          required
        />
        <Checkbox checked={chart} onCheckedChange={setChart}>
          {ru ? 'Добавить график' : 'Include a chart'}
        </Checkbox>
        <Button type="submit" pending={request.pending}>
          {ru ? 'Подготовить отчёт' : 'Prepare report'}
        </Button>
        <span
          role="status"
          style={{
            ...storyCaption,
            minHeight: '1lh',
            overflowWrap: 'anywhere',
          }}
        >
          {request.pending
            ? ru
              ? 'Подготовка отчёта…'
              : 'Preparing report…'
            : result}
        </span>
      </form>
    </UiCanvas>
  )
}

export const ScreenReader: StoryObj<typeof meta> = {
  name: 'Screen reader',
  render: () => <Report />,
}
