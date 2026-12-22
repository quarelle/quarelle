import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { useArgs } from 'storybook/preview-api'
import { SearchField, Form, Button } from '@quarelle/ui'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { VariantGrid } from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

interface Args {
  value: string
  icon: boolean
  readOnly: boolean
  disabled: boolean
}

function Query({
  value,
  icon,
  readOnly,
  disabled,
  onValue,
}: Args & { onValue: (value: string) => void }) {
  const ru = useStoryLocale() === 'ru'
  const label = ru ? 'Поиск города' : 'Search cities'
  return (
    <div style={{ width: 260, maxWidth: '100%' }}>
      <SearchField
        label={label}
        lang={ru ? 'ru' : 'en'}
        placeholder={label}
        value={value}
        onValueChange={onValue}
        disabled={disabled}
        readOnly={readOnly}
        showIcon={icon}
      />
    </div>
  )
}

const defaults = {
  value: 'Paris',
  icon: true,
  readOnly: false,
  disabled: false,
}
function Example(args: Partial<Args>) {
  const [value, setValue] = useState(args.value ?? defaults.value)
  return <Query {...defaults} {...args} value={value} onValue={setValue} />
}
const meta = {
  title: 'Quarelle/UI Kit/SearchField',
  id: 'tessera-ui-searchfield',
  args: defaults,
  argTypes: {
    value: { control: 'text' },
    icon: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    return (
      <UiCanvas>
        <Query {...args} onValue={value => updateArgs({ value })} />
      </UiCanvas>
    )
  },
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const SearchFieldPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('value', 'icon', 'readOnly', 'disabled'),
}
export const SearchFieldVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <VariantGrid
        rows={[
          { label: 'Empty', cells: [<Example key="empty" value="" />] },
          { label: 'With query', cells: [<Example key="query" />] },
          { label: 'Read only', cells: [<Example key="readOnly" readOnly />] },
          { label: 'Disabled', cells: [<Example key="disabled" disabled />] },
        ]}
      />
    </UiCanvas>
  ),
}
function Results({ submit = false }: { submit?: boolean }) {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [query, setQuery] = useState('')
  const cities = ru ? ['Лондон', 'Лион', 'Париж'] : ['London', 'Lyon', 'Paris']
  const label = ru ? 'Поиск города' : 'Search cities'
  return (
    <UiCanvas>
      <div style={{ width: 280, maxWidth: '100%', display: 'grid', gap: 8 }}>
        <SearchField
          lang={lang}
          label={label}
          placeholder={label}
          onValueChange={submit ? undefined : setQuery}
          onSearch={submit ? setQuery : undefined}
        />
        <output>
          {cities
            .filter(c => c.toLowerCase().includes(query.toLowerCase()))
            .join(', ') || (ru ? 'Ничего не найдено' : 'No cities found')}
        </output>
      </div>
    </UiCanvas>
  )
}
export const SearchFieldLive: Story = {
  name: 'Search as you type',
  parameters: noControls(),
  render: () => <Results />,
}
export const SearchFieldSubmit: Story = {
  name: 'Search on Enter',
  parameters: noControls(),
  render: () => <Results submit />,
}
export const SearchFieldForm: Story = {
  name: 'Form',
  parameters: noControls(),
  render: function ExampleForm() {
    const lang = useStoryLocale()
    const ru = lang === 'ru'
    const [last, setLast] = useState('')
    return (
      <UiCanvas>
        <Form
          onSubmit={event => {
            event.preventDefault()
            setLast(String(new FormData(event.currentTarget).get('city')))
          }}
          style={{ display: 'grid', gap: 8, width: 280, maxWidth: '100%' }}
        >
          <SearchField
            label={ru ? 'Поиск города' : 'Search cities'}
            lang={lang}
            name="city"
            defaultValue={ru ? 'Париж' : 'Paris'}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <Button type="submit">{ru ? 'Найти' : 'Search'}</Button>
            <Button type="reset">{ru ? 'Сбросить' : 'Reset'}</Button>
          </div>
          <output>{last}</output>
        </Form>
      </UiCanvas>
    )
  },
}
export const SearchFieldEmpty: Story = {
  name: 'Empty',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example value="" />
    </UiCanvas>
  ),
}
export const SearchFieldPlain: Story = {
  name: 'Without icon',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example icon={false} />
    </UiCanvas>
  ),
}

export const SearchFieldOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: function Overflow() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <div style={{ width: 200, maxWidth: '100%' }}>
          <Example
            key={String(ru)}
            value={
              ru
                ? 'Санкт-Петербург, Россия, Невский проспект'
                : 'San Francisco, California, United States'
            }
          />
        </div>
      </UiCanvas>
    )
  },
}
