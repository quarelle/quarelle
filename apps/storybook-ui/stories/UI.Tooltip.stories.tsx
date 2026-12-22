import { Popover } from '@base-ui/react/popover'
import { useId, useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'

import { FileText } from 'lucide-react'
import {
  Switch,
  Button,
  UiPortalProvider,
  useUiPortalContainer,
  type PortalContainer,
  Tooltip,
  type TooltipProps,
  type TooltipSide,
} from '@quarelle/ui'
import { PopupItem } from '../../../libs/ui/popup/src/items/PopupItem'
import { PopupPanel } from '../../../libs/ui/popup/src/panel/PopupPanel'
import { PopupSurface } from '../../../libs/ui/popup/src/surface/PopupSurface'
import { ThemePortal } from '../../../libs/ui/theme/src/portalContainer'
import {
  storyCaption,
  VariantGrid,
} from '../../../examples/storybook/shared/__mocks__/VariantGrid'
import { UiCanvas } from '../../../examples/storybook/shared/__mocks__/UiCanvas'
import { useStoryLocale } from '../../../examples/storybook/shared/__mocks__/storyLocale'
import {
  defaultControls,
  noControls,
} from '../../../examples/storybook/shared/__mocks__/controls'

interface TooltipStoryArgs extends Omit<TooltipProps, 'title' | 'children'> {
  title?: string
  side: TooltipSide
  delayDuration: number
  disabled: boolean
}

const SIDES: TooltipSide[] = ['top', 'right', 'bottom', 'left']

function Report({
  title,
  disabled,
  hintHost,
  ...options
}: Partial<TooltipStoryArgs> & { hintHost?: PortalContainer }) {
  const parentHost = useUiPortalContainer()
  const ru = useStoryLocale() === 'ru'
  const [open, setOpen] = useState(false)
  const titleId = useId()
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <UiPortalProvider value={hintHost ?? parentHost}>
        <Tooltip
          title={
            title ?? (ru ? 'Данные с 1 по 30 июня' : 'Data from June 1 to 30')
          }
          {...options}
          disabled={disabled || open}
        >
          <Popover.Trigger
            render={<Button>{ru ? 'Отчёт за июнь' : 'June report'}</Button>}
          />
        </Tooltip>
      </UiPortalProvider>
      <ThemePortal primitive={Popover.Portal}>
        <PopupSurface
          positioner={<Popover.Positioner side="bottom" align="center" />}
          popup={<Popover.Popup aria-labelledby={titleId} />}
        >
          <PopupPanel
            titleId={titleId}
            title={ru ? 'Заказы за июнь' : 'June orders'}
            style={{ width: 220 }}
          >
            <PopupItem
              label={ru ? 'Всего' : 'Total'}
              end={<strong>128</strong>}
            />
            <PopupItem label={ru ? 'Выполнено' : 'Completed'} end="112" />
            <PopupItem label={ru ? 'В работе' : 'In progress'} end="16" />
          </PopupPanel>
        </PopupSurface>
      </ThemePortal>
    </Popover.Root>
  )
}

const area = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'center',
  alignItems: 'center',
  gap: 24,
  padding: '52px 12px',
} as const
const meta = {
  title: 'Quarelle/UI Kit/Tooltip',
  id: 'tessera-ui-tooltip',
  args: {
    side: 'top',
    delayDuration: 200,
    disabled: false,
    align: 'center',
    sideOffset: 6,
    alignOffset: 0,
    avoidCollisions: true,
    interactive: true,
    followCursor: false,
    arrow: true,
    maxWidth: 300,
  },
  argTypes: {
    title: { control: 'text', description: 'Tooltip text' },
    side: { control: 'inline-radio', options: SIDES },
    delayDuration: { control: { type: 'number', min: 0, step: 100 } },
    disabled: { control: 'boolean' },
    align: { control: 'inline-radio', options: ['start', 'center', 'end'] },
    sideOffset: { control: 'number' },
    alignOffset: { control: 'number' },
    avoidCollisions: { control: 'boolean' },
    interactive: { control: 'boolean' },
    closeDelay: { control: { type: 'number', min: 0, step: 50 } },
    followCursor: { control: 'boolean' },
    arrow: { control: 'boolean' },
    maxWidth: { control: { type: 'number', min: 40, step: 10 } },
  },
  render: args => (
    <UiCanvas>
      <div style={area}>
        <Report {...args} />
      </div>
    </UiCanvas>
  ),
} satisfies Meta<TooltipStoryArgs>

export default meta
type Story = StoryObj<typeof meta>

export const TooltipPlayground: Story = {
  name: 'Playground',
  parameters: defaultControls(...Object.keys(meta.argTypes)),
}

export const TooltipVariants: Story = {
  name: 'Variants',
  parameters: noControls(),
  render: function Variants() {
    const ru = useStoryLocale() === 'ru'
    const labels = ru
      ? ['Сверху', 'Справа', 'Снизу', 'Слева']
      : ['Top', 'Right', 'Bottom', 'Left']
    return (
      <UiCanvas>
        <div style={{ ...area, width: '100%' }}>
          <VariantGrid
            rows={SIDES.map((side, i) => ({
              label: labels[i],
              cells: [<Report key={side} side={side} />],
            }))}
          />
        </div>
      </UiCanvas>
    )
  },
}

export const TooltipOverflow: Story = {
  name: 'Truncated text',
  parameters: noControls(),
  render: function Overflow() {
    const ru = useStoryLocale() === 'ru'
    const files = ru
      ? [
          'Июнь.csv',
          'Заказы за июнь по всем регионам и каналам продаж.csv',
          'ЗаказыЗаИюньПоВсемРегионамИКаналамПродажСРазбивкойПоНеделям.csv',
        ]
      : [
          'June.csv',
          'June orders across all regions and sales channels.csv',
          'JuneOrdersAcrossAllRegionsAndSalesChannelsGroupedByWeek.csv',
        ]
    return (
      <UiCanvas>
        <div style={area}>
          <ul
            aria-label={ru ? 'Файлы отчётов' : 'Report files'}
            style={{
              display: 'grid',
              gap: 12,
              ...storyCaption,
              color: 'var(--qrl-comp-fg)',
            }}
          >
            {files.map(name => (
              <li
                key={name}
                style={{ display: 'flex', gap: 8, alignItems: 'center' }}
              >
                <FileText size={16} aria-hidden />
                <Tooltip title={name} overflowOnly side="bottom">
                  <span
                    tabIndex={0}
                    style={{
                      display: 'block',
                      maxWidth: 220,
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {name}
                  </span>
                </Tooltip>
              </li>
            ))}
          </ul>
        </div>
      </UiCanvas>
    )
  },
}

export const TooltipDisabled: Story = {
  name: 'Disabled',
  parameters: noControls(),
  render: function Disabled() {
    const ru = useStoryLocale() === 'ru'
    const [enabled, setEnabled] = useState(false)
    return (
      <UiCanvas>
        <div style={area}>
          <Report disabled={!enabled} />
          <Switch checked={enabled} onCheckedChange={setEnabled}>
            {ru ? 'Показывать подсказку' : 'Show hint'}
          </Switch>
        </div>
      </UiCanvas>
    )
  },
}

export const TooltipPlacement: Story = {
  name: 'Placement',
  parameters: noControls(),
  render: function Placement() {
    const ru = useStoryLocale() === 'ru'
    const [avoid, setAvoid] = useState(true)
    const frame = useRef<HTMLDivElement>(null)
    return (
      <UiCanvas>
        <div
          style={{
            display: 'grid',
            gap: 16,
            width: '100%',
            maxWidth: 460,
            minWidth: 0,
          }}
        >
          <div
            ref={frame}
            data-placement-frame=""
            style={{
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              height: 116,
              paddingInlineStart: 'clamp(36px, 16%, 64px)',
              border: '1px solid var(--qrl-comp-frame-border-color)',
              borderRadius: 'var(--qrl-comp-frame-radius)',
              background: 'var(--qrl-comp-row-bg)',
            }}
          >
            <Report
              hintHost={frame}
              open
              title={ru ? '1–30 июня' : 'June 1–30'}
              side="left"
              align="start"
              sideOffset={12}
              alignOffset={4}
              avoidCollisions={avoid}
            />
          </div>
          <Switch checked={avoid} onCheckedChange={setAvoid}>
            {ru ? 'Учитывать край окна' : 'Avoid window edges'}
          </Switch>
        </div>
      </UiCanvas>
    )
  },
  play: async ({ canvas, canvasElement, globals, userEvent }) => {
    if (globals.catalog !== true) return
    const toggle = canvas.getByRole('switch')
    const frame = canvasElement.querySelector('[data-placement-frame]')!
    const checkClipping = (clipped: boolean) =>
      waitFor(() => {
        const hint = frame.querySelector('[data-tooltip-popup]')
        expect(hint).toBeVisible()
        const box = hint!.getBoundingClientRect()
        const bounds = frame.getBoundingClientRect()
        expect(box.left < bounds.left).toBe(clipped)
        expect(box.right).toBeLessThanOrEqual(bounds.right)
      })
    await checkClipping(false)
    await userEvent.click(toggle)
    await checkClipping(true)
    await userEvent.click(toggle)
    await checkClipping(false)
  },
}

export const TooltipAnchor: Story = {
  name: 'Anchor',
  parameters: noControls(),
  render: function Anchor() {
    const ru = useStoryLocale() === 'ru'
    const icon = useRef<SVGSVGElement>(null)
    return (
      <UiCanvas>
        <div style={{ ...area, paddingInlineStart: 72 }}>
          <Tooltip
            anchor={icon}
            title={ru ? 'Таблица CSV · 84 КБ' : 'CSV spreadsheet · 84 KB'}
          >
            <span
              tabIndex={0}
              style={{
                display: 'inline-flex',
                gap: 10,
                alignItems: 'center',
                ...storyCaption,
                padding: 8,
              }}
            >
              <FileText ref={icon} size={18} aria-hidden />
              {ru ? 'Заказы за июнь.csv' : 'June orders.csv'}
            </span>
          </Tooltip>
        </div>
      </UiCanvas>
    )
  },
}

export const TooltipFollowCursor: Story = {
  name: 'Follow cursor',
  parameters: noControls(),
  render: function Follow() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <div style={area}>
          <Tooltip
            followCursor
            arrow={false}
            sideOffset={14}
            title={ru ? '128 заказов за неделю' : '128 orders this week'}
          >
            <span
              tabIndex={0}
              role="img"
              aria-label={
                ru ? 'Заказы по дням недели' : 'Orders by day of week'
              }
              style={{
                display: 'flex',
                alignItems: 'end',
                gap: 5,
                height: 74,
                padding: 6,
              }}
            >
              {[12, 24, 16, 19, 27, 17, 13].map((count, day) => (
                <span
                  key={day}
                  style={{
                    width: 24,
                    height: count * 2,
                    background: 'var(--qrl-comp-control-active-color)',
                    borderRadius: 3,
                  }}
                />
              ))}
            </span>
          </Tooltip>
        </div>
      </UiCanvas>
    )
  },
}

export const TooltipInteractive: Story = {
  name: 'Interactive',
  parameters: noControls(),
  render: function Interactive() {
    const ru = useStoryLocale() === 'ru'
    return (
      <UiCanvas>
        <div style={area}>
          <Report
            closeDelay={400}
            title={ru ? 'Код отчёта: JUN-2026-128' : 'Report ID: JUN-2026-128'}
          />
        </div>
      </UiCanvas>
    )
  },
}

export const TooltipOpen: Story = {
  name: 'Open',
  parameters: noControls(),
  render: function Open() {
    const ru = useStoryLocale() === 'ru'
    const [status, setStatus] = useState<'ready' | 'open' | 'seen'>('ready')
    return (
      <UiCanvas>
        <div style={area}>
          <Report
            open={status === 'open'}
            onOpenChange={next => {
              if (status !== 'seen') setStatus(next ? 'open' : 'seen')
            }}
          />
          <Button
            variant="ghost"
            disabled={status !== 'seen'}
            onClick={() => setStatus('ready')}
          >
            {ru ? 'Сбросить пример' : 'Reset example'}
          </Button>
        </div>
      </UiCanvas>
    )
  },
  play: async ({ canvas, canvasElement, globals, userEvent }) => {
    if (globals.catalog !== true) return
    const [report, reset] = canvas.getAllByRole('button')
    const popup = () =>
      canvasElement.ownerDocument.querySelector('[data-tooltip-popup]')
    await userEvent.hover(report!)
    await waitFor(() => expect(popup()).toBeVisible())
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(popup()).toBeNull())
    await userEvent.click(reset!)
    expect(reset).toBeDisabled()
  },
}

export const TooltipDefaultOpen: Story = {
  name: 'Default open',
  parameters: noControls(),
  render: function Initial() {
    const ru = useStoryLocale() === 'ru'
    const [show, setShow] = useState(false)
    return (
      <UiCanvas>
        <div style={area}>
          <Button variant="ghost" onClick={() => setShow(!show)}>
            {show
              ? ru
                ? 'Убрать отчёт'
                : 'Remove report'
              : ru
                ? 'Добавить отчёт'
                : 'Add report'}
          </Button>
          {show && <Report defaultOpen />}
        </div>
      </UiCanvas>
    )
  },
}

export const TooltipLongPress: Story = {
  name: 'Long press',
  parameters: noControls(),
  render: () => (
    <UiCanvas>
      <div style={area}>
        <Report longPress />
      </div>
    </UiCanvas>
  ),
}

export const TooltipAppearance: Story = {
  name: 'Appearance',
  parameters: noControls(),
  render: function Appearance() {
    const ru = useStoryLocale() === 'ru'
    const title = ru
      ? 'В отчёт вошли все заказы с 1 по 30 июня, включая отменённые.'
      : 'The report includes all orders from June 1 to 30, including cancellations.'
    return (
      <UiCanvas>
        <div style={{ ...area, paddingBlock: 100 }}>
          <VariantGrid
            columns={[
              'maxWidth',
              ru ? 'Со стрелкой' : 'With arrow',
              ru ? 'Без стрелки' : 'Without arrow',
            ]}
            rows={[480, 180].map(width => ({
              cells: [
                <span key="size" style={storyCaption}>
                  {width} px
                </span>,
                <Report key="arrow" maxWidth={width} title={title} />,
                <Report
                  key="plain"
                  maxWidth={width}
                  arrow={false}
                  title={title}
                />,
              ],
            }))}
          />
        </div>
      </UiCanvas>
    )
  },
}
