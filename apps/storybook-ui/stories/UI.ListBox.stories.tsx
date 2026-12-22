import { WarehouseOptions } from './__mocks__/WarehouseOptions'
import {
  Form as UiForm,
  ListBox,
  Field,
  Button,
  EmptyState,
  LoadErrorState,
} from '@quarelle/ui'
import { LongOptions } from './__mocks__/LongOptions'
import { AsyncOptions } from './__mocks__/AsyncOptions'
import { type ReactNode, useMemo, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, waitFor } from 'storybook/test'
import { ListBoxSkeleton } from '../../../libs/ui/list-box/src/ListBox'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import {
  storyCaption,
  VariantGrid,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import styles from './__mocks__/Selection.module.css'

type Args = { multiple: boolean; disableSecond: boolean }
type Example = Partial<Args> & {
  search?: boolean
  large?: boolean
  limits?: boolean
  busy?: boolean
  count?: number
}
function Warehouses({
  multiple,
  disableSecond,
  large,
  search,
  limits,
  busy,
  count,
}: Example) {
  const lang = useStoryLocale()
  const ru = lang === 'ru'
  const [one, setOne] = useState(0)
  const [many, setMany] = useState([0, 2])
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState(false)
  const options = useMemo(() => {
    const cities = ru
      ? ['Москва', 'Казань', 'Омск', 'Самара']
      : ['Moscow', 'Kazan', 'Omsk', 'Samara']
    return Array.from(
      { length: large ? 10000 : (count ?? cities.length) },
      (_, i) => ({
        value: i,
        label: large
          ? (ru ? 'Склад ' : 'Warehouse ') + (i + 1)
          : (cities[i] ?? (ru ? 'Склад ' : 'Warehouse ') + (i + 1)),
        disabled: disableSecond && i === 1,
      }),
    )
  }, [large, ru, disableSecond, count])
  const needle = query.trim().toLowerCase()
  const label = multiple
    ? ru
      ? 'Склады · Можно выбрать несколько'
      : 'Warehouses · Select one or more'
    : ru
      ? 'Склад'
      : 'Warehouse'
  const common = {
    busy,
    lang,
    label,
    options: needle
      ? options.filter(o => o.label.toLowerCase().includes(needle))
      : options,
    virtualized: large,
    query: needle,
  }
  const content = (
    <>
      <span style={storyCaption}>
        {limits
          ? ru
            ? 'Выберите ровно два склада'
            : 'Select exactly two warehouses'
          : label}
      </span>
      {search && (
        <Field
          type="search"
          aria-label={ru ? 'Найти склад' : 'Find a warehouse'}
          placeholder={ru ? 'Найти склад' : 'Find a warehouse'}
          value={query}
          onChange={event => setQuery(event.target.value)}
        />
      )}
      {!common.options.length ? (
        <EmptyState
          size="compact"
          title={ru ? 'Склады не найдены' : 'No warehouses found'}
        />
      ) : multiple ? (
        <ListBox<number>
          {...common}
          multiple
          value={many}
          onValueChange={next => {
            setMany(next)
            setSaved(false)
          }}
          minSelected={limits ? 2 : undefined}
          maxSelected={limits ? 2 : undefined}
        />
      ) : (
        <ListBox<number> {...common} value={one} onValueChange={setOne} />
      )}
      {search && (
        <output style={storyCaption}>
          {ru ? 'Выбрано · ' : 'Selected · '}
          {many.length}
        </output>
      )}
    </>
  )
  return limits ? (
    <UiForm
      className={styles.panel}
      onSubmit={event => {
        event.preventDefault()
        setSaved(true)
      }}
    >
      {content}
      <div className={styles.actions}>
        <Button type="submit">{ru ? 'Применить' : 'Apply'}</Button>
        {saved && (
          <output style={storyCaption}>{ru ? 'Применено' : 'Applied'}</output>
        )}
      </div>
    </UiForm>
  ) : (
    <div className={styles.panel}>{content}</div>
  )
}
function rows(large = false) {
  return [
    { cells: [<Warehouses key="one" large={large} />] },
    { cells: [<Warehouses key="many" large={large} multiple />] },
  ]
}
const meta = {
  title: 'Quarelle/UI Kit/ListBox',
  id: 'tessera-ui-listbox',
  args: { multiple: false, disableSecond: false },
  argTypes: {
    multiple: { control: 'boolean' },
    disableSecond: { control: 'boolean' },
  },
  render: args => (
    <UiCanvas>
      <Warehouses {...args} />
    </UiCanvas>
  ),
} satisfies Meta<Args>
export default meta
type Story = StoryObj<typeof meta>
export const ListBoxPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('multiple', 'disableSecond'),
}
export const ListBoxVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <VariantGrid rows={rows()} />
    </UiCanvas>
  ),
}
export const ListBoxLongLabel: Story = {
  name: 'Long option labels',
  parameters: noControls(),
  render: () => <LongOptions kind="ListBox" />,
}
export const ListBoxDetails: Story = {
  name: 'Option content',
  parameters: noControls(),
  render: () => <WarehouseOptions kind="ListBox" />,
}
export const ListBoxSearch: Story = {
  name: 'Search',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Warehouses search multiple />
    </UiCanvas>
  ),
}
export const ListBoxVirtualized: Story = {
  name: 'Virtualized',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <VariantGrid rows={rows(true)} />
    </UiCanvas>
  ),
}
export const ListBoxLimits: Story = {
  name: 'Limits',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Warehouses limits multiple />
    </UiCanvas>
  ),
}

const labels = {
  ru: {
    loading: 'Загружаем склады',
    empty: 'Склады не найдены',
    error: 'Не удалось загрузить склады',
  },
  en: {
    loading: 'Loading warehouses',
    empty: 'No warehouses found',
    error: 'Could not load warehouses',
  },
}
const delay = () => new Promise(resolve => setTimeout(resolve, 1400))

function Panel({ children }: { children: ReactNode }) {
  return (
    <div style={{ width: 'min(264px, 100%)', minWidth: 'min(210px, 54vw)' }}>
      {children}
    </div>
  )
}

function Loading() {
  return <ListBoxSkeleton label={labels[useStoryLocale()].loading} />
}

function Empty() {
  return <EmptyState size="compact" title={labels[useStoryLocale()].empty} />
}

function Failed() {
  const locale = useStoryLocale()
  return (
    <LoadErrorState
      size="compact"
      title={labels[locale].error}
      description={
        locale === 'ru' ? 'Нет доступа к списку складов' : 'Access denied'
      }
    />
  )
}
export const ListBoxRefresh: Story = {
  name: 'Refresh',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Panel>
        <Refresh />
      </Panel>
    </UiCanvas>
  ),
}

function Refresh() {
  const ru = useStoryLocale() === 'ru'
  const [busy, setBusy] = useState(false)
  const [count, setCount] = useState(3)
  return (
    <>
      <Warehouses multiple busy={busy} count={count} />
      <Button
        pending={busy}
        onClick={async () => {
          setBusy(true)
          await delay()
          setCount(n => n + 1)
          setBusy(false)
        }}
      >
        {ru ? 'Обновить' : 'Refresh'}
      </Button>
    </>
  )
}

export const ListBoxLoading: Story = {
  name: 'Loading',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Panel>
        <Loading />
      </Panel>
    </UiCanvas>
  ),
}

export const ListBoxEmpty: Story = {
  tags: ['!dev'],
  name: 'Empty',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Panel>
        <Empty />
      </Panel>
    </UiCanvas>
  ),
}

export const ListBoxError: Story = {
  tags: ['!dev'],
  name: 'Error',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Panel>
        <Failed />
      </Panel>
    </UiCanvas>
  ),
}

export const ListBoxRequest: Story = {
  name: 'Loading and retry',
  parameters: noControls(),
  render: () => <AsyncOptions kind="ListBox" demo="request" />,
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    await userEvent.click(canvas.getByRole('button'))
    await waitFor(
      () => expect(canvas.getAllByRole('option').length).toBeGreaterThan(0),
      { timeout: 4000 },
    )
  },
}
export const ListBoxServerSearch: Story = {
  name: 'Server search',
  parameters: noControls(),
  render: () => <AsyncOptions kind="ListBox" demo="serverSearch" />,
}
export const ListBoxLoadMore: Story = {
  name: 'Load more',
  parameters: noControls(),
  render: () => <AsyncOptions kind="ListBox" demo="loadMore" />,
}
export const ListBoxKeyboard: Story = {
  name: 'Keyboard',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Warehouses disableSecond />
    </UiCanvas>
  ),
}
