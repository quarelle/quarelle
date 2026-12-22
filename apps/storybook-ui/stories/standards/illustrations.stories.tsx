import { type CSSProperties, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Checkbox, EmptyState, LoadErrorState } from '@quarelle/ui'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Standards/Illustrations',
  id: 'tessera-ui-kit-standards-illustrations',
  parameters: noControls(),
} satisfies Meta
export default meta

function Comparison() {
  const [limited, setLimited] = useState(false)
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
            '--story-variant-columns': 'repeat(3, max-content)',
          } as CSSProperties
        }
      >
        <Checkbox checked={limited} onCheckedChange={setLimited}>
          {ru ? 'Ограничить высоту до 96 px' : 'Limit height to 96 px'}
        </Checkbox>
        <VariantGrid
          rows={(['default', 'compact'] as const).map(size => {
            const style = { width: 248, height: limited ? 96 : undefined }
            return {
              label: size === 'default' ? '160\u00a0px' : '80\u00a0px',
              cells: [
                <EmptyState
                  key="empty"
                  size={size}
                  style={style}
                  title={ru ? 'Нет данных' : 'No data'}
                />,
                <LoadErrorState
                  key="error"
                  size={size}
                  style={style}
                  title={
                    ru ? 'Не удалось загрузить данные' : 'Could not load data'
                  }
                />,
              ],
            }
          })}
        />
      </div>
    </UiCanvas>
  )
}

export const VisualWeight: StoryObj<typeof meta> = {
  name: 'Visual weight',
  render: () => <Comparison />,
}
