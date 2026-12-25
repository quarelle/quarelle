import { Meta, StoryObj } from '@storybook/react'
import { useState } from 'react'
import { expect } from 'storybook/test'

import { Bubble, Button, IconButton } from '@quarelle/ui'
import { Funnel } from 'lucide-react'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import {
  storyCaption,
  VariantGrid,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { WidthComparison } from './__mocks__/WidthComparison'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

/**
 * Bubble показывает состояние точкой или числом. Положение и поведение задаёт владелец.
 */
interface BubbleStoryArgs {
  size: 'sm' | 'dot'
  tone: 'accent' | 'active' | 'draft' | 'error'
  compact: boolean
  max: number
  value: number
}

const TONES = ['accent', 'active', 'draft', 'error'] as const

const meta = {
  title: 'Quarelle/UI Kit/Bubble',
  id: 'tessera-ui-bubble',
  args: { size: 'sm', tone: 'accent', value: 3, compact: false, max: 99 },
  argTypes: {
    size: {
      control: 'inline-radio',
      options: ['sm', 'dot'],
      description: 'Counter or dot',
    },
    tone: {
      control: 'inline-radio',
      options: TONES,
      description: 'State tone',
    },
    compact: {
      control: 'boolean',
      if: { arg: 'size', eq: 'sm' },
      description: 'Use localized compact numbers instead of max',
    },
    max: {
      control: { type: 'number', min: 0, step: 1 },
      if: { arg: 'size', eq: 'sm' },
      description: 'Upper limit when compact is off',
    },
    value: {
      control: { type: 'number', step: 1 },
      if: { arg: 'size', eq: 'sm' },
      description: 'Counter value',
    },
  },
  render: function Playground({ size, tone, value, max, compact }) {
    const lang = useStoryLocale()
    return (
      <UiCanvas>
        {size === 'dot' ? (
          <Bubble size="dot" tone={tone} />
        ) : (
          <Bubble compact={compact} lang={lang} max={max} tone={tone}>
            {value}
          </Bubble>
        )}
      </UiCanvas>
    )
  },
} satisfies Meta<BubbleStoryArgs>

export default meta

type Story = StoryObj<typeof meta>

export const BubblePlayground: Story = {
  name: 'Playground',
  parameters: defaultControls('size', 'tone', 'value', 'compact', 'max'),
}

/** Каждый тон точкой, коротким и длинным числом. */
export const BubbleTones: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <VariantGrid
          columns={
            ru
              ? ['Точка', 'Одна цифра', 'Три цифры']
              : ['Dot', 'One digit', 'Three digits']
          }
          rows={TONES.map(tone => ({
            label: tone,
            cells: [
              <Bubble key="dot" size="dot" tone={tone} />,
              <Bubble key="few" tone={tone}>
                3
              </Bubble>,
              <Bubble max={999} key="many" tone={tone}>
                128
              </Bubble>,
            ],
          }))}
        />
      </UiCanvas>
    )
  },
  play: async ({ canvas, globals }) => {
    if (globals?.renderOnly) return
    for (const tone of TONES) expect(canvas.getByText(tone)).toBeVisible()
    expect(canvas.getAllByText('3')).toHaveLength(TONES.length)
    expect(canvas.getAllByText('128')).toHaveLength(TONES.length)
  },
}

export const BubbleDot: Story = {
  name: 'Dot',
  parameters: noControls(),
  render: function Dot() {
    const ru = useStoryLocale() === 'ru'
    const [active, setActive] = useState(true)
    return (
      <UiCanvas>
        <IconButton
          label={ru ? 'Только открытые заказы' : 'Open orders only'}
          active={active}
          aria-pressed={active}
          onClick={() => setActive(!active)}
        >
          <Funnel width={16} height={16} />
        </IconButton>
        <span style={storyCaption}>
          {active
            ? ru
              ? 'Только открытые заказы'
              : 'Open orders only'
            : ru
              ? 'Все заказы'
              : 'All orders'}
        </span>
      </UiCanvas>
    )
  },
  play: async ({ canvas, globals, userEvent }) => {
    if (globals.catalog !== true) return
    const button = canvas.getByRole('button')
    for (const next of [false, true]) {
      await userEvent.click(button)
      expect(button).toHaveAttribute('aria-pressed', String(next))
      expect(button.querySelector('[data-active-indicator]')).toHaveAttribute(
        'data-shown',
        String(next),
      )
    }
  },
}

export const BubbleCount: Story = {
  name: 'Count',
  parameters: noControls(),
  render: function Count() {
    const ru = useStoryLocale() === 'ru'
    const [count, setCount] = useState(99)
    const [open, setOpen] = useState(false)
    const label =
      (ru ? 'Активные фильтры, всего ' : 'Active filters, total ') + count
    return (
      <UiCanvas>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 24,
          }}
        >
          <Bubble tone="active" max={Infinity}>
            {count}
          </Bubble>
          <IconButton
            active
            count={count}
            label={count > 99 ? label + ' · 99+' : label}
            tooltip={label}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <Funnel width={16} height={16} />
          </IconButton>
          <Button onClick={() => setCount(count === 99 ? 100 : 99)}>
            {count === 99
              ? ru
                ? 'Добавить фильтр'
                : 'Add filter'
              : ru
                ? 'Убрать фильтр'
                : 'Remove filter'}
          </Button>
          {open && <span style={storyCaption}>{label}</span>}
        </div>
      </UiCanvas>
    )
  },
  play: async ({ canvas, globals, userEvent }) => {
    if (globals.catalog !== true) return
    const [filter, change] = canvas.getAllByRole('button')
    await userEvent.click(change!)
    expect(canvas.getByText('100')).toBeVisible()
    expect(filter).toHaveTextContent('99+')
    expect(filter).toHaveAccessibleName(/100/)
    await userEvent.click(change!)
    expect(filter).toHaveTextContent('99')
    expect(canvas.queryByText('99+')).toBeNull()
  },
}

export const BubbleLimit: Story = {
  name: 'Limit',
  parameters: noControls(),
  render: function Limit() {
    const ru = useStoryLocale() === 'ru'
    const [sign, setSign] = useState(1)
    return (
      <UiCanvas>
        <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
          <VariantGrid
            columns={[
              'max={99}',
              'max={999}',
              ru ? 'Без ограничения' : 'No limit',
            ]}
            rows={[99, 100, 999, 1000].map(amount => ({
              cells: [99, 999, Infinity].map(max => (
                <Bubble key={max} max={max}>
                  {amount * sign}
                </Bubble>
              )),
            }))}
          />
          <Button onClick={() => setSign(-sign)}>
            {ru ? 'Сменить знак' : 'Change sign'}
          </Button>
        </div>
      </UiCanvas>
    )
  },
  play: async ({ canvas, globals, userEvent }) => {
    if (globals.catalog !== true) return
    const button = canvas.getByRole('button')
    await userEvent.click(button)
    expect(canvas.getAllByText('-1000')).toHaveLength(3)
    await userEvent.click(button)
    expect(canvas.getAllByText('99+')).toHaveLength(3)
    expect(canvas.getByText('999+')).toBeVisible()
  },
}

export const BubbleCompact: Story = {
  name: 'Compact',
  parameters: noControls(),
  render: function Compact() {
    const lang = useStoryLocale()
    const ru = lang === 'ru'
    const [sign, setSign] = useState(1)
    return (
      <UiCanvas>
        <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}>
          <VariantGrid
            columns={[ru ? 'Точное число' : 'Exact value', 'ru-RU', 'en-US']}
            rows={[1250, 2500000].map(amount => {
              const value = amount * sign
              return {
                cells: [
                  <span key="exact" style={storyCaption}>
                    {value}
                  </span>,
                  <Bubble key="ru" compact lang="ru-RU">
                    {value}
                  </Bubble>,
                  <Bubble key="en" compact lang="en-US">
                    {value}
                  </Bubble>,
                ],
              }
            })}
          />
          <Button onClick={() => setSign(-sign)}>
            {ru ? 'Сменить знак' : 'Change sign'}
          </Button>
        </div>
      </UiCanvas>
    )
  },
  play: async ({ canvas, globals, userEvent }) => {
    if (globals.catalog !== true) return
    const button = canvas.getByRole('button')
    const compact = { ru: '1,3 тыс.', en: '1.3K' }
    for (const prefix of ['-', '']) {
      await userEvent.click(button)
      expect(canvas.getByText(prefix + compact.ru)).toBeVisible()
      expect(canvas.getByText(prefix + compact.en)).toBeVisible()
    }
  },
}

export const BubbleOverflow: Story = {
  name: 'Overflow',
  parameters: noControls(),
  render: function Overflow() {
    const lang = useStoryLocale()
    const ru = lang === 'ru'
    const row = {
      ...storyCaption,
      display: 'flex',
      alignItems: 'center',
      gap: 8,
    }
    return (
      <UiCanvas>
        <WidthComparison wide={320} limit={144}>
          <div style={{ display: 'grid', gap: 12 }}>
            <div style={row}>
              <span>{ru ? 'Сообщения за неделю' : 'Messages this week'}</span>
              <Bubble compact lang={lang}>
                {1250}
              </Bubble>
            </div>
            <div style={row}>
              <span>
                {ru ? 'Есть новые сообщения' : 'New messages available'}
              </span>
              <Bubble size="dot" aria-hidden />
            </div>
          </div>
        </WidthComparison>
      </UiCanvas>
    )
  },
}
