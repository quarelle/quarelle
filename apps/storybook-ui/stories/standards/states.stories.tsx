import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button, Checkbox, ListBox, TextField } from '@quarelle/ui'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import {
  VariantGrid,
  storyCaption,
} from '../../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { noControls } from '../../../../examples/storybook/shared/__mocks__/controls'

const meta = {
  title: 'Quarelle/UI Kit/Standards/States',
  id: 'tessera-ui-kit-standards-states',
  parameters: noControls(),
} satisfies Meta
export default meta

function Actions() {
  const ru = useStoryLocale() === 'ru'
  const [count, setCount] = useState(0)
  const [pending, setPending] = useState(true)
  const [disabled, setDisabled] = useState(false)
  const label = ru ? 'Добавить строку' : 'Add row'
  const run = () => setCount(n => n + 1)
  return (
    <UiCanvas>
      <div style={{ display: 'grid', gap: 16, minWidth: 0 }}>
        <Checkbox checked={pending} onCheckedChange={setPending}>
          {ru
            ? 'Блокировать повтор второй команды (pending)'
            : 'Block the second action (pending)'}
        </Checkbox>
        <Checkbox checked={disabled} onCheckedChange={setDisabled}>
          {ru ? 'Отключить обе команды' : 'Disable both actions'}
        </Checkbox>
        <VariantGrid
          rows={[
            {
              label: ru ? 'Первая команда' : 'First action',
              cells: [
                <Button key="busy" aria-busy disabled={disabled} onClick={run}>
                  {label}
                </Button>,
              ],
            },
            {
              label: ru ? 'Вторая команда' : 'Second action',
              cells: [
                <Button
                  key="pending"
                  aria-busy
                  pending={pending}
                  disabled={disabled}
                  onClick={run}
                >
                  {label}
                </Button>,
              ],
            },
          ]}
        />
        <output style={storyCaption}>
          {ru ? 'Строк' : 'Rows'} · {count}
        </output>
      </div>
    </UiCanvas>
  )
}

function Fields() {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [name, setName] = useState('Q1')
  const label = ru ? 'Название отчёта' : 'Report name'
  const error = ru ? 'Это название уже занято.' : 'This name is already in use.'
  return (
    <UiCanvas>
      <div style={{ width: 440, maxWidth: '100%' }}>
        <VariantGrid
          rows={[
            {
              label: 'invalid',
              cells: [
                <TextField
                  key="edit"
                  lang={lang}
                  label={label}
                  value={name}
                  onValueChange={setName}
                  error={name === 'Q1' ? error : undefined}
                />,
              ],
            },
            {
              label: 'invalid + readOnly',
              cells: [
                <TextField
                  key="read"
                  lang={lang}
                  label={label}
                  value="Q1"
                  readOnly
                  error={error}
                />,
              ],
            },
            {
              label: 'invalid + disabled',
              cells: [
                <TextField
                  key="locked"
                  lang={lang}
                  label={label}
                  value="Q1"
                  disabled
                  error={error}
                />,
              ],
            },
          ]}
        />
      </div>
    </UiCanvas>
  )
}

function Selection() {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [value, setValue] = useState([0, 2])
  const label = ru ? 'Разделы отчёта' : 'Report sections'
  const names = ru
    ? ['Сводка', 'Динамика', 'Приложения']
    : ['Summary', 'Trends', 'Appendices']
  return (
    <UiCanvas>
      <div style={{ width: 280, maxWidth: '100%', display: 'grid', gap: 8 }}>
        <span style={storyCaption}>{label}</span>
        <ListBox<number>
          lang={lang}
          label={label}
          multiple
          value={value}
          onValueChange={setValue}
          options={names.map((label, value) => ({
            label,
            value,
            disabled: value === 2,
          }))}
        />
      </div>
    </UiCanvas>
  )
}

export const ActionPriority: StoryObj<typeof meta> = {
  name: 'Action priority',
  render: () => <Actions />,
}
export const InvalidFields: StoryObj<typeof meta> = {
  name: 'Invalid fields',
  render: () => <Fields />,
}
export const SelectionAndFocus: StoryObj<typeof meta> = {
  name: 'Selection and focus',
  render: () => <Selection />,
}
