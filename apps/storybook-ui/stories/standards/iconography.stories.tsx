import { type CSSProperties, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox } from '@quarelle/ui'
import { ChevronDown, Funnel, Info, Pin } from 'lucide-react'
import { useUiIcons } from '../../../../libs/ui/icons/src/uiIcons'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Standards/Iconography',
  id: 'tessera-ui-kit-standards-iconography',
  parameters: noControls(),
} satisfies Meta
export default meta

const samples = [
  ['menuBack', 'Назад', 'Back'],
  ['submenu', 'Далее', 'Next'],
  ['expand', 'Раскрыть', 'Expand'],
  ['clear', 'Очистить', 'Clear'],
  ['checkboxChecked', 'Выбор', 'Check'],
  ['search', 'Поиск', 'Search'],
  ['filter', 'Фильтр', 'Filter'],
  ['pin', 'Закрепить', 'Pin'],
  ['info', 'Сведения', 'Info'],
  ['alertWarning', 'Внимание', 'Warning'],
] as const

const axis =
  'transparent calc(50% - .5px), currentColor calc(50% - .5px) calc(50% + .5px), transparent calc(50% + .5px)'

function Comparison() {
  const [guides, setGuides] = useState(false)
  const icons = {
    ...useUiIcons(),
    expand: ChevronDown,
    filter: Funnel,
    pin: Pin,
    info: Info,
  }
  const ru = useStoryLocale() === 'ru'
  return (
    <UiCanvas>
      <div
        style={
          {
            display: 'grid',
            gap: 16,
            minWidth: 0,
            width: '100%',
            '--story-variant-columns': `repeat(${samples.length + 1}, max-content)`,
          } as CSSProperties
        }
      >
        <Checkbox checked={guides} onCheckedChange={setGuides}>
          {ru ? 'Показать границы и оси' : 'Show bounds and axes'}
        </Checkbox>
        <VariantGrid
          columns={samples.map(sample => sample[ru ? 1 : 2])}
          rows={[16, 14, 12].map(size => ({
            label: size + '\u00a0px',
            cells: samples.map(([key]) => {
              const Icon = icons[key]
              return (
                <span
                  key={key}
                  style={{
                    display: 'grid',
                    placeItems: 'center',
                    width: '100%',
                    height: 32,
                    position: 'relative',
                  }}
                >
                  <Icon width={size} height={size} />
                  {guides && (
                    <span
                      aria-hidden
                      style={{
                        position: 'absolute',
                        width: size,
                        height: size,
                        outline: '1px solid',
                        opacity: 0.25,
                        background: `linear-gradient(90deg, ${axis}),linear-gradient(${axis})`,
                      }}
                    />
                  )}
                </span>
              )
            }),
          }))}
        />
      </div>
    </UiCanvas>
  )
}

export const OpticalAlignment: StoryObj<typeof meta> = {
  name: 'Optical alignment',
  render: () => <Comparison />,
}
