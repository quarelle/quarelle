import { useDangerAction } from './__mocks__/ActionConfirmation'
import type {
  DemoMeta,
  DemoStory,
} from '../../../examples/storybook/shared/demoMeta'
import { useArgs } from 'storybook/preview-api'
import { useId, useState } from 'react'
import {
  Bell,
  CircleAlert,
  Funnel,
  Pencil,
  SlidersHorizontal,
  Star,
  Trash2,
} from 'lucide-react'
import { expect, fn, userEvent } from 'storybook/test'
import { columnFilteringLabels } from '../../../libs/plugins/features/column-filtering/src/labels'

import { IconButton, type IconButtonProps } from '@quarelle/ui'
import {
  ButtonActionExample,
  DangerExamples,
  VARIANT_LABELS,
} from './__mocks__/ButtonActionExample'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import {
  useStoryLabels,
  useStoryLocale,
} from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  storyCaption,
  VariantGrid,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { playAsyncAction, useAsyncAction } from './__mocks__/asyncAction'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

// При сокращении счётчика доступное имя сохраняет и видимый текст, и точное число.
const countName = (name: string, count: number) =>
  count > 99 ? name + ' · 99+' : name

/**
 * Кнопка-иконка кита (ADR 0098): база кнопок шапки, ячейки, строки, тулбара и панелей.
 * Размер default, compact или xs; форма `circle` или `square`; `ghost` — прозрачная, `outline` — с рамкой, `overlay` — чип поверх
 * контента (действия строки); `label` — имя и тултип. Включённая — цвет и бабл: точка,
 * число `count` или свой значок (ADR 0129).
 */
const IconButtonDemo = ({
  withActiveIcon,
  label,
  ...props
}: Omit<
  Parameters<typeof IconButton>[0],
  'children' | 'activeIcon' | 'label'
> & {
  label?: string
  /** Свой значок включённой кнопки — `activeIcon`. */
  withActiveIcon?: boolean
}) => {
  const favorite = useFavoriteLabel()
  const labels = useStoryLabels()
  const count =
    props.active && props.indicator !== false ? (props.count ?? 0) : 0
  const name =
    label || (count > 0 ? labels.withActiveCount(favorite, count) : favorite)
  return (
    <UiCanvas>
      <IconButton
        {...props}
        aria-pressed={props.active}
        label={countName(name, count)}
        tooltip={props.tooltip || name}
        activeIcon={
          withActiveIcon ? <Star size={16} fill="currentColor" /> : undefined
        }
      >
        <Star size={16} />
      </IconButton>
    </UiCanvas>
  )
}

const useFavoriteLabel = () =>
  useStoryLocale() === 'ru' ? 'Добавить в избранное' : 'Add to favorites'

const VARIANTS = ['ghost', 'outline', 'overlay'] as const

const meta = {
  title: 'Quarelle/UI Kit/IconButton',
  id: 'tessera-ui-iconbutton',
  component: IconButton,
  render: args => <IconButtonDemo {...args} />,
  argTypes: {
    label: { control: 'text' },
    tooltip: { control: 'text' },
    indicatorTone: {
      control: 'inline-radio',
      options: ['active', 'draft', 'error'],
      if: { arg: 'active' },
    },
    variant: { control: 'inline-radio', options: VARIANTS },
    shape: { control: 'inline-radio', options: ['circle', 'square'] },
    size: { control: 'inline-radio', options: ['default', 'compact', 'xs'] },
    tone: {
      control: 'inline-radio',
      options: ['none', 'danger'],
      mapping: { none: undefined },
      description: 'Tone: a dangerous action is red (ADR 0206)',
    },
    draft: { if: { arg: 'active', truthy: false } },
    count: { control: { type: 'number', min: 0 }, if: { arg: 'active' } },
    withActiveIcon: { if: { arg: 'active' } },
    indicator: { if: { arg: 'active' } },
    tooltipWhenDisabled: { if: { arg: 'disabled' } },
  },
  args: {
    shape: 'circle',
    size: 'default',
    variant: 'ghost',
    active: false,
    draft: false,
    count: 0,
    withActiveIcon: false,
    indicator: true,
    indicatorTone: 'active',
    disabled: false,
    tooltipWhenDisabled: false,
    pending: false,
    onClick: fn(),
  },
} satisfies DemoMeta<typeof IconButtonDemo>

export default meta

type Story = DemoStory<typeof meta>

export const IconButtonPlayground: Story = {
  name: 'Playground',
  render: function Render(args) {
    const [, updateArgs] = useArgs()
    return (
      <IconButtonDemo
        {...args}
        onClick={event => {
          args.onClick?.(event)
          updateArgs({ active: !args.active, draft: false })
        }}
      />
    )
  },
  parameters: defaultControls(
    'label',
    'tooltip',
    'variant',
    'shape',
    'size',
    'tone',
    'active',
    'draft',
    'count',
    'withActiveIcon',
    'indicator',
    'indicatorTone',
    'pending',
    'disabled',
    'tooltipWhenDisabled',
  ),
}

function FavoriteToggle(
  props: Pick<
    IconButtonProps,
    'variant' | 'shape' | 'size' | 'label' | 'tooltip' | 'aria-describedby'
  >,
) {
  const [active, setActive] = useState(false)
  const favorite = useFavoriteLabel()
  return (
    <IconButton
      {...props}
      active={active}
      aria-pressed={active}
      label={props.label ?? favorite}
      onClick={() => setActive(!active)}
    >
      <Star size={16} />
    </IconButton>
  )
}

const RunButton = (props: IconButtonProps) => (
  <IconButton {...props} {...useAsyncAction()} />
)

/** Каждая строка задаёт оформление, форму и размер. Столбцы меняют только состояние команды. */
export const IconButtonVariants: Story = {
  name: 'Variants',
  parameters: { ...noControls(), requirements: ['UB10', 'IR12'] },
  render: function Render(_, { viewMode }) {
    const ru = useStoryLocale() === 'ru'
    const favorite = useFavoriteLabel()
    const saved = ru ? 'В избранном' : 'In favorites'
    const notifications = ru
      ? 'Уведомления, 3 непрочитанных'
      : 'Notifications, 3 unread'
    const draft = ru
      ? 'Продолжить редактирование черновика'
      : 'Continue editing draft'
    const remove = ru ? 'Удалить' : 'Delete'
    const shapes = ['circle', 'square'] as const
    const sizes = ['default', 'compact', 'xs'] as const
    const [result, setResult] = useState<{ label: string; count: number }>()
    const deletion = useDangerAction('row')
    const report = (label: string) => () => {
      deletion.reset()
      setResult(prev => ({ label, count: (prev?.count ?? 0) + 1 }))
    }
    if (viewMode === 'docs')
      return (
        <UiCanvas>
          <VariantGrid
            columns={
              ru
                ? ['Обычный', 'Компактный', 'XS']
                : ['Default', 'Compact', 'XS']
            }
            rows={VARIANTS.flatMap(variant =>
              shapes.map(shape => ({
                label:
                  VARIANT_LABELS[variant] +
                  ' · ' +
                  (ru ? (shape === 'circle' ? 'круг' : 'квадрат') : shape),
                cells: sizes.map(size => (
                  <FavoriteToggle
                    variant={variant}
                    shape={shape}
                    size={size}
                    key={size}
                  />
                )),
              })),
            )}
          />
        </UiCanvas>
      )
    const rows = VARIANTS.flatMap(variant =>
      shapes.flatMap(shape =>
        sizes.map(size => {
          const appearance = { variant, shape, size }
          const action = {
            ...appearance,
            label: favorite,
            onClick: report(favorite),
            children: <Star size={16} />,
          }
          const danger = {
            ...appearance,
            label: remove,
            onClick: (e: React.MouseEvent<HTMLButtonElement>) =>
              deletion.request(e.currentTarget),
            tone: 'danger' as const,
            children: <Trash2 size={16} />,
          }
          return {
            label: [
              VARIANT_LABELS[variant],
              ru ? (shape === 'circle' ? 'круг' : 'квадрат') : shape,
              size === 'xs'
                ? 'XS'
                : ru
                  ? size === 'default'
                    ? 'обычный'
                    : 'компактный'
                  : size,
            ].join(' · '),
            cells: [
              <IconButton {...action} />,
              <IconButton
                {...action}
                active
                label={saved}
                onClick={report(saved)}
              />,
              <IconButton
                {...appearance}
                active
                count={3}
                label={notifications}
                onClick={report(notifications)}
              >
                <Bell size={16} />
              </IconButton>,
              <IconButton
                {...appearance}
                draft
                label={draft}
                onClick={report(draft)}
              >
                <Pencil size={16} />
              </IconButton>,
              <IconButton {...action} pending />,
              <IconButton {...action} disabled />,
              <IconButton {...danger} />,
              <IconButton {...danger} pending />,
              <RunButton {...action} />,
            ],
          }
        }),
      ),
    )
    return (
      <UiCanvas>
        <div style={{ overflowX: 'auto', padding: 6 }}>
          <VariantGrid
            columns={
              ru
                ? [
                    'Обычная',
                    'Активная',
                    'Счётчик',
                    'Черновик',
                    'Ожидание',
                    'Недоступна',
                    'Опасное действие',
                    'Опасное действие + ожидание',
                    'Запустить',
                  ]
                : [
                    'Default',
                    'Active',
                    'Count',
                    'Draft',
                    'Pending',
                    'Disabled',
                    'Danger',
                    'Danger + Pending',
                    'Run action',
                  ]
            }
            rows={rows}
          />
          {deletion.feedback ?? (
            <output style={storyCaption}>
              {result && result.label + ' · ' + result.count}
            </output>
          )}
        </div>
      </UiCanvas>
    )
  },
  play: async ({ canvasElement, globals }) => {
    if (globals.catalog !== true) return
    const buttons = [...canvasElement.querySelectorAll('button[data-variant]')]
    expect(buttons).toHaveLength(18 * 9)
    const combinations = new Set<string>()
    for (let offset = 0; offset < buttons.length; offset += 9) {
      const row = buttons.slice(offset, offset + 9)
      const appearance = (button: Element) =>
        ['data-variant', 'data-shape', 'data-size']
          .map(key => button.getAttribute(key))
          .join('/')
      const first = row[0]!
      combinations.add(appearance(first))
      for (const [index, button] of row.entries()) {
        expect(appearance(button)).toBe(appearance(first))
        expect(button.getAttribute('aria-label')).toBe(
          buttons[index]!.getAttribute('aria-label'),
        )
      }
      expect(row[1]).toHaveAttribute('data-active')
      expect(
        row[2]!.querySelector('[data-active-indicator]'),
      ).toHaveTextContent('3')
      expect(row[3]).toHaveAttribute('data-draft')
      expect(row[4]).toHaveAttribute('aria-busy', 'true')
      expect(row[5]).toBeDisabled()
      expect(row[6]).toHaveAttribute('data-tone', 'danger')
      expect(row[7]).toHaveAttribute('data-tone', 'danger')
      expect(row[7]).toHaveAttribute('aria-busy', 'true')
    }
    expect(combinations.size).toBe(18)
    await playAsyncAction(canvasElement, 18)
  },
}

const ActiveToggle = (args: Parameters<typeof IconButtonDemo>[0]) => {
  const [active, setActive] = useState(args.active)
  return (
    <IconButtonDemo
      {...args}
      active={active}
      onClick={() => setActive(value => !value)}
    />
  )
}

const playToggle: Story['play'] = async ({ canvasElement, globals, args }) => {
  if (globals.catalog !== true) return
  const button = canvasElement.querySelector('button')!
  const label = button.getAttribute('aria-label')
  for (const pressed of [false, true]) {
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', String(pressed))
    expect(button).toHaveAttribute('aria-label', label)
    if (args.withActiveIcon) {
      expect(button.querySelector('svg')).toHaveAttribute(
        'fill',
        pressed ? 'currentColor' : 'none',
      )
    } else {
      expect(button.querySelector('[data-active-indicator]')).toHaveAttribute(
        'data-shown',
        String(pressed),
      )
    }
  }
  button.blur()
}

export const IconButtonOverlay: Story = {
  name: 'Overlay',
  parameters: noControls(),
  args: { variant: 'overlay' },
  render: () => (
    <UiCanvas>
      <div style={{ position: 'relative', width: 240, maxWidth: '100%' }}>
        <svg
          aria-hidden="true"
          viewBox="0 0 240 120"
          style={{ display: 'block', width: '100%', borderRadius: 8 }}
        >
          <rect width="240" height="120" fill="#b9dae5" />
          <circle cx="67" cy="39" r="20" fill="#fff1c8" />
          <path d="M0 68 42 46 83 63 155 18 240 59V120H0Z" fill="#729dab" />
          <path d="M0 87 85 48 164 83 240 39V120H0Z" fill="#417381" />
          <path d="M0 72Q64 103 120 90T240 66V120H0Z" fill="#214c5b" />
        </svg>
        <div style={{ position: 'absolute', top: 10, insetInlineEnd: 10 }}>
          <FavoriteToggle variant="overlay" shape="square" size="compact" />
        </div>
      </div>
    </UiCanvas>
  ),
  play: async ({ canvasElement, globals }) => {
    if (globals.catalog !== true) return
    const button = canvasElement.querySelector('button')!
    for (const pressed of [true, false]) {
      await userEvent.click(button)
      expect(button).toHaveAttribute('aria-pressed', String(pressed))
    }
    button.blur()
  },
}

export const IconButtonActive: Story = {
  name: 'Active',
  parameters: noControls(),
  args: { active: true },
  render: args => <ActiveToggle {...args} />,
  play: playToggle,
}

export const IconButtonDraft: Story = {
  name: 'Draft',
  parameters: noControls(),
  render: function Draft() {
    const ru = useStoryLocale() === 'ru'
    const [draft, setDraft] = useState(true)
    const label = draft
      ? ru
        ? 'Настройки с неприменёнными изменениями'
        : 'Settings with unapplied changes'
      : ru
        ? 'Настройки'
        : 'Settings'
    return (
      <UiCanvas>
        <IconButton
          draft={draft}
          label={label}
          onClick={() => setDraft(!draft)}
        >
          <SlidersHorizontal width={16} height={16} />
        </IconButton>
        <span style={storyCaption}>
          {draft
            ? ru
              ? 'Изменения не применены'
              : 'Unapplied changes'
            : ru
              ? 'Изменения применены'
              : 'Changes applied'}
        </span>
      </UiCanvas>
    )
  },
}

export const IconButtonActiveIcon: Story = {
  name: 'Active — icon',
  parameters: noControls(),
  args: { active: true, withActiveIcon: true, indicator: false },
  render: args => <ActiveToggle {...args} />,
  play: playToggle,
}

export const IconButtonActiveCount: Story = {
  name: 'Active — count',
  parameters: noControls(),
  args: { active: true, count: 3 },
  render: function Render({ active, count }) {
    const labels = useStoryLabels()
    const filters = columnFilteringLabels(labels).filters
    const [shown, setShown] = useState<number>()
    const counts = [count ?? 3, 99, 100]
    return (
      <UiCanvas>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 16,
            minWidth: 0,
          }}
        >
          <VariantGrid
            columns={counts.map(String)}
            rows={[
              {
                cells: counts.map((value, index) => (
                  <IconButton
                    key={value}
                    // Счётчик растёт вправо за пределы кнопки. В конце ряда нужен запас для 99+.
                    style={
                      index === counts.length - 1
                        ? { marginInlineEnd: '2rem' }
                        : undefined
                    }
                    aria-expanded={shown === value}
                    onClick={() =>
                      setShown(shown === value ? undefined : value)
                    }
                    active={active}
                    count={value}
                    label={countName(
                      labels.withActiveCount(filters, value),
                      value,
                    )}
                    tooltip={labels.withActiveCount(filters, value)}
                  >
                    <Funnel width={16} height={16} />
                  </IconButton>
                )),
              },
            ]}
          />
          <output style={storyCaption}>
            {shown !== undefined && labels.withActiveCount(filters, shown)}
          </output>
        </div>
      </UiCanvas>
    )
  },
  play: async ({ canvasElement, globals }) => {
    if (globals.catalog !== true) return
    const buttons = canvasElement.querySelectorAll('button')
    expect([...buttons].map(button => button.textContent)).toEqual([
      '3',
      '99',
      '99+',
    ])
    expect(buttons[2]!.getAttribute('aria-label')).toContain('100')
    expect(buttons[2]!.getAttribute('aria-label')).toContain('99+')
  },
}

export const IconButtonErrorCount: Story = {
  name: 'Error count',
  parameters: noControls(),
  render: function ErrorCount() {
    const ru = useStoryLocale() === 'ru'
    const [open, setOpen] = useState(false)
    return (
      <UiCanvas>
        <IconButton
          active
          count={2}
          indicatorTone="error"
          label={ru ? 'Ошибок в журнале: 2' : 'Errors in log: 2'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <CircleAlert width={16} height={16} />
        </IconButton>
        {open && (
          <span style={storyCaption}>
            {ru
              ? 'Не удалось сохранить строки 3 и 7.'
              : 'Could not save rows 3 and 7.'}
          </span>
        )}
      </UiCanvas>
    )
  },
}

export const IconButtonDanger: Story = {
  name: 'Danger',
  parameters: noControls(),
  render: () => <DangerExamples iconOnly variants={VARIANTS} />,
}

export const IconButtonDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: () => <ButtonActionExample iconOnly state="disabled" />,
}

export const IconButtonPending: Story = {
  name: 'Pending',
  parameters: noControls(),
  render: () => <ButtonActionExample iconOnly state="pending" />,
}

export const IconButtonBusy: Story = {
  name: 'Busy',
  parameters: noControls(),
  render: () => <ButtonActionExample iconOnly state="busy" />,
}

export const IconButtonKeyboard: Story = {
  name: 'Keyboard',
  parameters: noControls(),
  render: function Keyboard(args) {
    const ru = useStoryLocale() === 'ru'
    return (
      <ActiveToggle
        {...args}
        active={false}
        tooltip={
          ru
            ? 'Сохранить в избранном для быстрого доступа'
            : 'Save to favorites for quick access'
        }
      />
    )
  },
  play: async ({ canvas, userEvent, globals }) => {
    if (globals.catalog !== true) return
    const button = canvas.getByRole('button')
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(button).toHaveAttribute('aria-pressed', 'true')
    await userEvent.keyboard(' ')
    expect(button).toHaveAttribute('aria-pressed', 'false')
  },
}

export const IconButtonLongLabel: Story = {
  name: 'Long label',
  parameters: noControls(),
  render: function LongLabel() {
    const ru = useStoryLocale() === 'ru'
    const descriptionId = useId()
    const label = ru
      ? 'Добавить в избранное отчёт «Сводка заказов по регионам за июнь»'
      : 'Add the June order summary by region report to favorites'
    const action = ru ? 'Добавить отчёт в избранное' : 'Add report to favorites'
    const file = ru
      ? 'СводкаЗаказовПоВсемРегионамЗаИюнь2026.xlsx'
      : 'OrderSummaryForAllRegionsForJune2026.xlsx'
    return (
      <UiCanvas>
        <span hidden id={descriptionId}>
          {file}
        </span>
        <VariantGrid
          columns={
            ru
              ? ['Длинное имя', 'Отдельная подсказка']
              : ['Long name', 'Custom tooltip']
          }
          rows={(['default', 'compact', 'xs'] as const).map(size => ({
            label:
              size === 'default'
                ? 'Default'
                : size === 'compact'
                  ? 'Compact'
                  : 'XS',
            cells: [
              <FavoriteToggle key="name" size={size} label={label} />,
              <FavoriteToggle
                key="tooltip"
                size={size}
                label={action}
                tooltip={action + ' — ' + file}
                aria-describedby={descriptionId}
              />,
            ],
          }))}
        />
      </UiCanvas>
    )
  },
}
