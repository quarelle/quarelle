import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert, Button, Checkbox, Popover, TextField } from '@quarelle/ui'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Standards/Typography',
  id: 'tessera-ui-kit-standards-typography',
  parameters: noControls(),
} satisfies Meta
export default meta

function Report() {
  const ru = useStoryLocale() === 'ru'
  const [emphasis, setEmphasis] = useState(false)
  const [chart, setChart] = useState(true)
  const [name, setName] = useState('')
  const fallback = ru ? 'Июнь' : 'June'
  return (
    <UiCanvas>
      <div
        style={{
          display: 'grid',
          gap: 20,
          width: 420,
          maxWidth: '100%',
          minWidth: 0,
        }}
      >
        <Checkbox checked={emphasis} onCheckedChange={setEmphasis}>
          {ru ? 'Изменить шрифт родительского блока' : 'Change the parent font'}
        </Checkbox>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr)',
            gap: 16,
            font: emphasis
              ? 'italic 700 22px/2 serif'
              : '400 16px/1.5 sans-serif',
            letterSpacing: emphasis ? 3 : 'normal',
          }}
        >
          <div>{ru ? 'Параметры отчёта' : 'Report settings'}</div>
          <TextField
            lang={ru ? 'ru' : 'en'}
            label={ru ? 'Название отчёта' : 'Report name'}
            description={
              ru ? 'Появится на первой странице.' : 'Shown on the first page.'
            }
            maxLength={40}
            showCount
            value={name}
            onValueChange={setName}
            placeholder={fallback}
          />
          <Checkbox checked={chart} onCheckedChange={setChart}>
            {ru ? 'Добавить график' : 'Include a chart'}
          </Checkbox>
          <Alert
            layout="stacked"
            title={ru ? 'Черновик' : 'Draft'}
            description={
              ru ? 'Отчёт виден только вам.' : 'Only you can see this report.'
            }
          />
          <div>
            <Popover>
              <Popover.Trigger>
                <Button>{ru ? 'Проверить состав' : 'Review contents'}</Button>
              </Popover.Trigger>
              <Popover.Content width={260}>
                <Popover.Header>{name.trim() || fallback}</Popover.Header>
                <Popover.Body>
                  {chart
                    ? ru
                      ? 'Таблица и график'
                      : 'Table and chart'
                    : ru
                      ? 'Только таблица'
                      : 'Table only'}
                </Popover.Body>
              </Popover.Content>
            </Popover>
          </div>
        </div>
      </div>
    </UiCanvas>
  )
}

export const TextRoles: StoryObj<typeof meta> = { render: () => <Report /> }
