import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Combobox, Popover, TextField } from '@quarelle/ui'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Standards/Interaction',
  id: 'tessera-ui-kit-standards-interaction',
  parameters: noControls(),
} satisfies Meta
export default meta

function ReportSettings() {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [selected, setSelected] = useState([0, 1])
  const sections = ru
    ? ['Сводка', 'Динамика', 'Прогноз']
    : ['Summary', 'Trends', 'Forecast']
  const title = ru ? 'Разделы отчёта' : 'Report sections'
  return (
    <UiCanvas>
      <div
        style={{
          display: 'grid',
          gap: 12,
          width: 320,
          maxWidth: '100%',
          justifyItems: 'start',
        }}
      >
        <TextField
          lang={lang}
          label={ru ? 'Название отчёта' : 'Report name'}
          defaultValue={ru ? 'Итоги месяца' : 'Monthly results'}
        />
        <Popover>
          <Popover.Trigger>
            <Button>
              {title} ({selected.length})
            </Button>
          </Popover.Trigger>
          <Popover.Content width={320} side="right">
            <Popover.Header>{title}</Popover.Header>
            <Popover.Body>
              <Combobox<number>
                lang={lang}
                label={ru ? 'Включить в отчёт' : 'Include in report'}
                multiple
                value={selected}
                onValueChange={setSelected}
                options={sections.map((label, value) => ({ label, value }))}
              />
            </Popover.Body>
            <Popover.Footer>
              <Popover.Close>
                <Button>{ru ? 'Готово' : 'Done'}</Button>
              </Popover.Close>
            </Popover.Footer>
          </Popover.Content>
        </Popover>
        <TextField lang={lang} label={ru ? 'Комментарий' : 'Comment'} />
      </div>
    </UiCanvas>
  )
}

export const FocusOrder: StoryObj<typeof meta> = {
  name: 'Focus order',
  render: () => <ReportSettings />,
}
