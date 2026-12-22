import { useState, type CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert, Button, NumberField, Segments } from '@quarelle/ui'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { storyCaption } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Standards/Rounding',
  id: 'tessera-ui-kit-standards-rounding',
  parameters: noControls(),
} satisfies Meta
export default meta

function PrintSettings({ radius }: { radius: number }) {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [paper, setPaper] = useState('A4')
  const [copies, setCopies] = useState<number | null>(1)
  return (
    <div style={{ '--radius-md': radius + 'px' } as CSSProperties}>
      <UiCanvas>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr)',
            width: 220,
            maxWidth: '100%',
            gap: 16,
          }}
        >
          <span style={storyCaption}>
            {ru ? 'Радиус' : 'Radius'} · {radius} px
          </span>
          <Segments
            aria-label={ru ? 'Формат бумаги' : 'Paper size'}
            options={['A4', 'A5'].map(value => ({ value, label: value }))}
            value={paper}
            onValueChange={setPaper}
          />
          <NumberField
            lang={lang}
            label={ru ? 'Копии' : 'Copies'}
            min={1}
            value={copies}
            onValueChange={setCopies}
          />
          <Alert
            title={paper + ' × ' + (copies ?? '—')}
            action={
              <Button
                onClick={() => {
                  setPaper('A4')
                  setCopies(1)
                }}
              >
                {ru ? 'Сбросить' : 'Reset'}
              </Button>
            }
          />
        </div>
      </UiCanvas>
    </div>
  )
}

export const NestedCorners: StoryObj<typeof meta> = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap' }}>
      {[8, 1, 0].map(radius => (
        <PrintSettings key={radius} radius={radius} />
      ))}
    </div>
  ),
}
