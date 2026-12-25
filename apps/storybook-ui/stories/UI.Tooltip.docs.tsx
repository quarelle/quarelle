import { uiPages } from '../../../tools/docs/ui-reference'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'
import markdown from '../../../docs/ui-kit/components/Tooltip.md?raw'
import { componentGuide } from './componentGuide'

const guide = componentGuide(markdown)

const usage = `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip title="Data from June 1 to 30">
      <Button onClick={openReport}>June report</Button>
    </Tooltip>
  )
}`
const variantCode = (label1: string, label2: string) => (
  <Source
    language="tsx"
    code={`<Tooltip side="right" title="${label1}">
  <Button onClick={openReport}>${label2}</Button>
</Tooltip>`}
  />
)

export const tooltipDocs = {
  accessibilityText: {
    ru: guide.description('Доступность'),
    en: 'Give the trigger its own accessible name. A string or number in `title` provides a description on focus. Supply your own description for rich content. If the trigger has `aria-describedby` or `aria-description`, include the full explanation there. `Escape` cancels a pending tooltip or closes an open one without moving focus. A new automatic tooltip replaces the previous one and closes when its anchor scrolls completely out of view. With `open`, the application controls visibility.',
  },
  usage: guide.usage,
  usageText: {
    ru: guide.description('Использование'),
    en: 'A tooltip gives a brief explanation of an element on hover or keyboard focus.',
  },

  example: {
    ru: <Source language="tsx" code={guide.example('Использование')} />,
    en: <Source language="tsx" code={usage} />,
  },
  variantCode: {
    ru: <Source language="tsx" code={guide.example('Варианты')} />,
    en: variantCode('Data from June 1 to 30', 'June report'),
  },
  variants: guide.variants,
  placement: {
    ru: guide.description('Варианты'),
    en: 'Choose the side that keeps important content visible. The tooltip appears above the trigger by default and can change sides when space is limited.',
  },
} satisfies Record<string, DocsTranslation>

const fileExample = `import { Tooltip } from '@quarelle/ui'

export function ReportFile({ name }: { name: string }) {
  return (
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
  )
}`

export const states = {
  overflow: guide.state({
    title: { ru: 'Обрезанный текст', en: 'Truncated text' },
    description:
      'With `overflowOnly`, the tooltip appears only for clipped text and disappears when the text fits again. Hover, tab to the text or touch and hold for half a second to read it in full. Set `longPress={false}` if another action uses that gesture.',
    example: fileExample,
  }),
  disabled: guide.state({
    title: { ru: 'Отключение подсказки', en: 'Disabling the hint' },
    description:
      'Set `disabled` on the tooltip when the explanation is already visible on the page. The trigger remains available.',
    example: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport, datesVisible }: { openReport: () => void, datesVisible: boolean }) {
  return (
    <Tooltip title="Data from June 1 to 30" disabled={datesVisible}>
      <Button onClick={openReport}>June report</Button>
    </Tooltip>
  )
}`,
  }),
  placement: guide.state({
    title: { ru: 'Положение у края окна', en: 'Placement near an edge' },
    description:
      'Near a window edge, the tooltip can change sides to keep the text visible. Setting `avoidCollisions={false}` keeps the requested side but may clip the text.',
    example: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip
      title="Data from June 1 to 30"
      side="left" align="start" sideOffset={12} alignOffset={4} avoidCollisions={false}
    >
      <Button onClick={openReport}>June report</Button>
    </Tooltip>
  )
}`,
  }),
  anchor: guide.state({
    title: { ru: 'Привязка к другому элементу', en: 'Separate anchor' },
    description:
      'Use `anchor` to position the tooltip relative to another element. For example, hovering a file name can show a tooltip next to its icon.',
    example: `import { useRef } from 'react'
import { Tooltip } from '@quarelle/ui'

export function ReportFile() {
  const icon = useRef<HTMLSpanElement>(null)
  return (
    <Tooltip anchor={icon} title="CSV spreadsheet · 84 KB">
      <span tabIndex={0}>
        <span ref={icon} aria-hidden>📄</span> June orders.csv
      </span>
    </Tooltip>
  )
}`,
  }),
  cursor: guide.state({
    title: { ru: 'Следование за указателем', en: 'Follow the pointer' },
    description:
      'On a large surface such as a chart, `followCursor` keeps the tooltip near the mouse pointer. For keyboard and touch input, the tooltip uses `anchor` or the trigger itself.',
    example: `import { Tooltip } from '@quarelle/ui'

export function WeeklyOrders() {
  return (
    <Tooltip followCursor arrow={false} sideOffset={14} title="128 orders this week">
      <span tabIndex={0} role="img" aria-label="Orders by day of week"
        style={{ display: 'flex', alignItems: 'end', gap: 5 }}>
        {[12, 24, 16, 19, 27, 17, 13].map((count, day) => (
          <span key={day} style={{ width: 24, height: count * 2, background: 'currentColor' }} />
        ))}
      </span>
    </Tooltip>
  )
}`,
  }),
  interactive: guide.state({
    title: { ru: 'Выделение текста', en: 'Selecting text' },
    description:
      'Move the pointer onto the tooltip to read or copy its text. Keep nearby buttons clear. The default delay is 150 ms. Increase `closeDelay` for wider gaps. Use a popover for links and actions.',
    example: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip
      title="Report ID: JUN-2026-128"
      closeDelay={400}
    >
      <Button onClick={openReport}>June report</Button>
    </Tooltip>
  )
}`,
  }),
  controlled: guide.state({
    title: { ru: 'Управление извне', en: 'Controlled visibility' },
    description:
      'When visibility depends on application state, use `open` and `onOpenChange`. For example, the application can remember that a user dismissed a hint and keep it hidden on later visits.',
    example: `import { useState } from 'react'
import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  const [status, setStatus] = useState('ready')
  return (
    <>
      <Tooltip
        title="Data from June 1 to 30"
        open={status === 'open'}
        onOpenChange={next => {
          if (status !== 'seen') setStatus(next ? 'open' : 'seen')
        }}
      >
        <Button onClick={openReport}>June report</Button>
      </Tooltip>
      <Button disabled={status !== 'seen'} onClick={() => setStatus('ready')}>
        Reset example
      </Button>
    </>
  )
}`,
  }),
  initial: guide.state({
    title: { ru: 'Начальная видимость', en: 'Open on mount' },
    description:
      'Set `defaultOpen` to show the tooltip when its trigger first appears. After dismissal, hover or focus can open it again.',
    example: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip
      title="Data from June 1 to 30"
      defaultOpen
    >
      <Button onClick={openReport}>June report</Button>
    </Tooltip>
  )
}`,
  }),
  appearance: guide.state({
    title: { ru: 'Ширина и стрелка', en: 'Width and arrow' },
    description:
      '`maxWidth` sets an upper limit. By default, the tooltip narrows to fit the available space near the edge of the window. Long words and file names wrap even without spaces. Hide the arrow with `arrow={false}` when the trigger is clear. If the text needs scrolling, open a Popover on click. Tooltip has no internal scrolling and focus stays on the trigger.',
    example: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip
      title="The report includes all orders from June 1 to 30, including cancellations."
      maxWidth={180} arrow={false}
    >
      <Button onClick={openReport}>June report</Button>
    </Tooltip>
  )
}`,
  }),
  touch: guide.state({
    title: { ru: 'Удержание на сенсорном экране', en: 'Touch and hold' },
    description:
      'Enable `longPress` to let people read the tooltip without activating the trigger. A half-second press opens the hint and a short tap activates the trigger. Scrolling or tapping elsewhere closes the hint.',
    example: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip title="Data from June 1 to 30" longPress>
      <Button onClick={openReport}>June report</Button>
    </Tooltip>
  )
}`,
  }),
} satisfies DocsStates

export const api = uiPages.Tooltip
