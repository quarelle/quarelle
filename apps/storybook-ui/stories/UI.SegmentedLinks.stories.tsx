import type { Meta, StoryObj } from '@storybook/react'
import { type CSSProperties, useState } from 'react'
import { useArgs } from 'storybook/preview-api'
import { expect } from 'storybook/test'

import { SegmentedLinks } from '@quarelle/ui'
import {
  storyCaption,
  VariantGrid,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { WidthComparison } from './__mocks__/WidthComparison'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'

const paths = ['/reports/', '/reports/orders/', '/reports/stock/'] as const
type Path = (typeof paths)[number] | '/reports/search/'
interface Args {
  currentHref: Path
  current: 'page' | 'location'
}

function Links({
  currentHref,
  current,
  onNavigate,
  name,
  compareWidths = false,
  showContent = false,
}: {
  onNavigate: (path: Path) => void
  showContent?: boolean
  name?: string
  compareWidths?: boolean
} & Args) {
  const ru = useStoryLocale() === 'ru'
  // В новой вкладке открываем выбранный отчёт в отдельном примере.
  const root =
    'iframe.html?id=tessera-ui-segmentedlinks--segmented-links-navigation&viewMode=story&globals=locale:' +
    (ru ? 'ru' : 'en') +
    '#'
  const labels = ru ? ['Обзор', 'Заказы', 'Склад'] : ['Home', 'Orders', 'Stock']
  const content = ru
    ? ['Отчёт за июнь', 'Заказы за июнь', 'Остатки на 30 июня']
    : ['June report', 'Orders in June', 'Stock on June 30']
  const orderDetail =
    current === 'location' && currentHref === '/reports/orders/'
  const navigation = (label?: string) => (
    <SegmentedLinks
      aria-label={[ru ? 'Отчёты' : 'Reports', label]
        .filter(Boolean)
        .join(' · ')}
      aria-current={current}
      currentHref={root + currentHref}
      options={paths.map((path, i) => ({
        href: root + path,
        label: compareWidths ? content[i] : labels[i],
        onClick(event) {
          if (
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.altKey ||
            event.shiftKey
          )
            return
          event.preventDefault()
          onNavigate(path)
        },
      }))}
    />
  )
  if (compareWidths)
    return <WidthComparison limit={240}>{navigation}</WidthComparison>
  return (
    <div
      style={
        {
          width: 'min(262px, 100%)',
          minWidth: 'min(218px, 59vw)',
          '--qrl-comp-segments-item-padding-x': 'clamp(4px, 5vw - 12px, 8px)',
        } as CSSProperties
      }
    >
      {navigation(name)}
      {showContent && (
        <output
          style={{
            display: 'block',
            marginTop: 12,
            ...storyCaption,
          }}
        >
          {currentHref === '/reports/search/'
            ? ru
              ? 'Результаты поиска'
              : 'Search results'
            : orderDetail
              ? ru
                ? 'Заказ № 1042'
                : 'Order #1042'
              : content[paths.indexOf(currentHref)]}
          <code
            style={{
              display: 'block',
              marginTop: 4,
              fontSize: storyCaption.fontSize,
              color: 'var(--qrl-comp-control-color)',
            }}
          >
            {orderDetail ? '/reports/orders/1042/' : currentHref}
          </code>
        </output>
      )}
    </div>
  )
}

function Example({
  name,
  initial = '/reports/',
  current = 'page',
  showContent = false,
}: {
  name?: string
  initial?: Path
  current?: Args['current']
  showContent?: boolean
}) {
  const [href, setHref] = useState<Path>(initial)
  return (
    <Links
      name={name}
      currentHref={href}
      current={current}
      onNavigate={setHref}
      showContent={showContent}
    />
  )
}

const meta = {
  title: 'Quarelle/UI Kit/SegmentedLinks',
  id: 'tessera-ui-segmentedlinks',
  args: { currentHref: '/reports/', 'aria-current': 'page' },
  argTypes: {
    currentHref: { control: 'select', options: [...paths, '/reports/search/'] },
    'aria-current': {
      control: 'inline-radio',
      options: ['page', 'location'],
    },
  },
  render: function Playground(args) {
    const [, updateArgs] = useArgs()
    return (
      <UiCanvas>
        <Links
          showContent
          currentHref={args.currentHref}
          current={args['aria-current']}
          onNavigate={currentHref => updateArgs({ currentHref })}
        />
      </UiCanvas>
    )
  },
} satisfies Meta<{ currentHref: Path; 'aria-current': Args['current'] }>
export default meta
type Story = StoryObj<typeof meta>

export const SegmentedLinksPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('currentHref', 'aria-current'),
}

export const SegmentedLinksVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          rows={[
            {
              label: ru ? 'Страница' : 'Page',
              cells: [
                <Example
                  key="page"
                  name={ru ? 'Страница' : 'Page'}
                  initial="/reports/orders/"
                />,
              ],
            },
            {
              label: ru ? 'Раздел' : 'Section',
              cells: [
                <Example
                  key="location"
                  name={ru ? 'Раздел' : 'Section'}
                  initial="/reports/orders/"
                  current="location"
                />,
              ],
            },
            {
              label: ru ? 'Вне списка' : 'No match',
              cells: [
                <Example
                  key="other"
                  name={ru ? 'Вне списка' : 'No match'}
                  initial="/reports/search/"
                />,
              ],
            },
          ]}
        />
      </UiCanvas>
    )
  },
  play: async ({ canvas, globals, userEvent }) => {
    if (globals.catalog !== true) return
    const [page, section, other] = canvas.getAllByRole('navigation')
    expect(page!.querySelector('[aria-current]')).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(section!.querySelector('[aria-current]')).toHaveAttribute(
      'aria-current',
      'location',
    )
    expect(other!.querySelector('[aria-current]')).toBeNull()
    await userEvent.click(
      canvas.getAllByRole('link', { name: /Склад|Stock/ })[2]!,
    )
    expect(other!.querySelector('[aria-current]')).toHaveTextContent(
      /Склад|Stock/,
    )
  },
}

export const SegmentedLinksLongLabel: Story = {
  name: 'Label overflow',
  parameters: noControls(),
  render: function LongLabel() {
    const [href, setHref] = useState<Path>('/reports/')
    return (
      <UiCanvas>
        <Links
          currentHref={href}
          current="page"
          onNavigate={setHref}
          compareWidths
        />
      </UiCanvas>
    )
  },
}

export const SegmentedLinksSection: Story = {
  name: 'Current section',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example initial="/reports/orders/" current="location" showContent />
    </UiCanvas>
  ),
}

export const SegmentedLinksUnmatched: Story = {
  name: 'No matching link',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example initial="/reports/search/" showContent />
    </UiCanvas>
  ),
}

export const SegmentedLinksNavigation: Story = {
  name: 'Keyboard navigation',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <Example
        initial={paths.find(path => path === window.location.hash.slice(1))}
        showContent
      />
    </UiCanvas>
  ),
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const [overview, orders] = canvas.getAllByRole('link')
    await userEvent.click(overview!)
    await userEvent.tab()
    expect(orders).toHaveFocus()
    expect(overview).toHaveAttribute('aria-current', 'page')
    await userEvent.keyboard('{Enter}')
    expect(orders).toHaveAttribute('aria-current', 'page')
    expect(overview).not.toHaveAttribute('aria-current')
  },
}
