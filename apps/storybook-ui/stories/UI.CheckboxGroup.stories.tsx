import styles from './__mocks__/TextFieldExamples.module.css'
import { Form as UiForm, CheckboxGroup, Button } from '@quarelle/ui'
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { WidthComparison } from './__mocks__/WidthComparison'
import {
  VariantGrid,
  storyCaption,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

const channelKeys = ['email', 'app', 'sms'] as const
type Channel = (typeof channelKeys)[number]
type Case =
  | 'basic'
  | 'composition'
  | 'controlled'
  | 'limits'
  | 'exact'
  | 'dynamic'
  | 'form'
  | 'required'
  | 'disabled'
  | 'readOnly'

type Args = {
  mode: 'basic' | 'disabled' | 'readOnly'
  disableSms: boolean
}
const stack = { display: 'grid', gap: 12, maxWidth: '100%', minWidth: 0 }
function Channels({
  example = 'basic',
  disableSms = false,
}: {
  example?: Case
  disableSms?: boolean
}) {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [value, setValue] = useState<Channel[]>(
    example === 'required'
      ? []
      : example === 'exact' || example === 'dynamic'
        ? ['email', 'app']
        : ['email'],
  )
  const [reduced, setReduced] = useState(false)
  const [result, setResult] = useState<string>()
  const label = ru ? 'Каналы уведомлений' : 'Notification channels'
  const names = [
    ru ? 'По почте' : 'Email',
    example === 'composition'
      ? ru
        ? 'В центре уведомлений приложения'
        : 'In the app notification center'
      : ru
        ? 'В приложении'
        : 'In app',
    ru ? 'По СМС' : 'SMS',
  ]
  const native = example === 'form' || example === 'required'
  const maximum =
    example === 'dynamic'
      ? reduced
        ? 1
        : 3
      : example === 'limits' || example === 'exact'
        ? 2
        : undefined
  const group = (
    <CheckboxGroup<Channel>
      aria-label={label}
      lang={lang}
      {...(native ? { name: 'channel', defaultValue: value } : { value })}
      onValueChange={next => {
        if (!native) setValue(next)
        setResult(undefined)
      }}
      readOnly={example === 'readOnly'}
      disabled={example === 'disabled'}
      required={example === 'required'}
      minSelected={example === 'exact' ? 2 : undefined}
      maxSelected={maximum}
    >
      {Item => {
        const channels = channelKeys.map((key, i) => (
          <Item key={key} value={key} disabled={disableSms && key === 'sms'}>
            {names[i]!}
          </Item>
        ))
        return example === 'composition' ? (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-start',
              gap: 16,
            }}
          >
            {channels}
          </div>
        ) : (
          channels
        )
      }}
    </CheckboxGroup>
  )
  return (
    <div style={stack}>
      <span style={storyCaption}>
        {label}
        {example === 'exact' &&
          (ru ? ' · Выберите ровно два' : ' · Select exactly two')}
      </span>
      {example === 'dynamic' && (
        <Button onClick={() => setReduced(v => !v)}>
          {(ru ? 'Изменить максимум на ' : 'Set maximum to ') +
            (reduced ? 3 : 1)}
        </Button>
      )}
      {native ? (
        <UiForm
          style={stack}
          onSubmit={event => {
            event.preventDefault()
            const data = new FormData(event.currentTarget).getAll('channel')
            setResult(
              data.join(', ') ||
                (ru ? 'Нет выбранных каналов' : 'No channels selected'),
            )
          }}
          onReset={() => setResult(undefined)}
        >
          {group}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button type="submit">{ru ? 'Применить' : 'Apply'}</Button>
            <Button type="reset" variant="ghost">
              {ru ? 'Сбросить' : 'Reset'}
            </Button>
          </div>
          {result && <output style={storyCaption}>{result}</output>}
        </UiForm>
      ) : example === 'composition' ? (
        <WidthComparison limit={192}>{group}</WidthComparison>
      ) : (
        group
      )}
      {example === 'controlled' && (
        <>
          <output style={storyCaption}>
            {ru ? 'Выбрано' : 'Selected'} · {value.length}
          </output>
          <Button onClick={() => setValue([])} disabled={!value.length}>
            {ru ? 'Снять все отметки' : 'Clear selection'}
          </Button>
        </>
      )}
      {example === 'exact' && (
        <Button
          onClick={() => setResult(ru ? 'Применено' : 'Applied')}
          disabled={value.length !== 2}
        >
          {ru ? 'Применить' : 'Apply'}
        </Button>
      )}
      {example === 'exact' && result && (
        <output style={storyCaption}>{result}</output>
      )}
    </div>
  )
}

const meta = {
  title: 'Quarelle/UI Kit/CheckboxGroup',
  id: 'tessera-ui-checkboxgroup',
  args: { mode: 'basic', disableSms: false },
  argTypes: {
    mode: {
      control: 'inline-radio',
      options: ['basic', 'disabled', 'readOnly'],
    },
    disableSms: { control: 'boolean' },
  },
  render: ({ mode, disableSms }) => (
    <UiCanvas>
      <Channels example={mode} disableSms={disableSms} />
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const CheckboxGroupPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('mode', 'disableSms'),
}
export const CheckboxGroupVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          rows={[
            {
              label: ru ? 'Выбор' : 'Editable',
              cells: [<Channels key="basic" />],
            },
            {
              label: ru ? 'СМС недоступны' : 'SMS unavailable',
              cells: [<Channels key="item" disableSms />],
            },
            {
              label: ru ? 'Группа недоступна' : 'Disabled',
              cells: [<Channels key="disabled" example="disabled" />],
            },
            {
              label: ru ? 'Только чтение' : 'Read only',
              cells: [<Channels key="readOnly" example="readOnly" />],
            },
          ]}
        />
      </UiCanvas>
    )
  },
}
export const CheckboxGroupComposition: Story = {
  name: 'Composition',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Channels example="composition" />
    </UiCanvas>
  ),
}
export const CheckboxGroupControlled: Story = {
  name: 'Controlled',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Channels example="controlled" />
    </UiCanvas>
  ),
}
export const CheckboxGroupLimits: Story = {
  name: 'Limits',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Channels example="limits" />
    </UiCanvas>
  ),
}
export const CheckboxGroupExactCount: Story = {
  name: 'Exact Count',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Channels example="exact" />
    </UiCanvas>
  ),
}
export const CheckboxGroupDynamicLimits: Story = {
  name: 'Dynamic Limits',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Channels example="dynamic" />
    </UiCanvas>
  ),
}
export const CheckboxGroupForm: Story = {
  name: 'Form',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Channels example="form" />
    </UiCanvas>
  ),
}

export const CheckboxGroupTypedValues: Story = {
  name: 'Typed values',
  parameters: noControls(),
  render: function TypedValues() {
    const ru = useStoryLocale() === 'ru'
    const [selected, setSelected] = useState<number[]>([1])
    const [sent, setSent] = useState<string>()
    return (
      <UiCanvas>
        <UiForm
          className={styles.stack}
          onSubmit={event => {
            event.preventDefault()
            const values = new FormData(event.currentTarget).getAll('channel')
            setSent(JSON.stringify(values))
          }}
        >
          <CheckboxGroup<number>
            aria-label={ru ? 'Каналы уведомлений' : 'Notification channels'}
            name="channel"
            value={selected}
            onValueChange={next => {
              setSelected(next)
              setSent(undefined)
            }}
            getFormValue={id => 'channel-' + id}
          >
            {Item => (
              <>
                <Item value={1}>{ru ? 'По почте' : 'Email'}</Item>
                <Item value={2}>{ru ? 'По СМС' : 'SMS'}</Item>
              </>
            )}
          </CheckboxGroup>
          <div className={styles.actions}>
            <Button type="submit">{ru ? 'Отправить' : 'Submit'}</Button>
          </div>
          <output className={styles.result}>
            <span>value = {JSON.stringify(selected)}</span>
            {sent && <span>FormData = {sent}</span>}
          </output>
        </UiForm>
      </UiCanvas>
    )
  },
}

export const CheckboxGroupRequired: Story = {
  name: 'Required',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Channels example="required" />
    </UiCanvas>
  ),
}
export const CheckboxGroupDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Channels example="disabled" disableSms />
    </UiCanvas>
  ),
}
export const CheckboxGroupReadOnly: Story = {
  name: 'Read Only',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Channels example="readOnly" />
    </UiCanvas>
  ),
}
