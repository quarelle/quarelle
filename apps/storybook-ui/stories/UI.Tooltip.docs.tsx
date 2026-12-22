import type { ApiSections } from './DocsApi'
import { apiFields as field } from './apiFields'
import { Source } from '@storybook/addon-docs/blocks'
import type { DocsStates, DocsTranslation } from './DocsText'

const usage = {
  ru: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip title="Данные с 1 по 30 июня">
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}`,
  en: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip title="Data from June 1 to 30">
      <Button onClick={openReport}>June report</Button>
    </Tooltip>
  )
}`,
}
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
    ru: 'У элемента должно быть доступное имя без подсказки. Строка или число в `title` дополняют описание при фокусе. Для сложного содержимого задайте описание сами. Если у элемента есть `aria-describedby` или `aria-description`, включите в него всё пояснение. `Escape` отменяет показ или закрывает подсказку без перемещения фокуса. Новая автоматическая подсказка заменяет предыдущую. Когда её источник полностью уходит из видимой области, подсказка закрывается. При явном управлении через `open` за видимость отвечает приложение.',
    en: 'Give the trigger its own accessible name. A string or number in `title` provides a description on focus. Supply your own description for rich content. If the trigger has `aria-describedby` or `aria-description`, include the full explanation there. `Escape` cancels a pending tooltip or closes an open one without moving focus. A new automatic tooltip replaces the previous one and closes when its anchor scrolls completely out of view. With `open`, the application controls visibility.',
  },
  usage: { ru: 'Использование', en: 'Usage' },
  usageText: {
    ru: 'Всплывающая подсказка даёт краткое пояснение к элементу при наведении или фокусе с клавиатуры.',
    en: 'A tooltip gives a brief explanation of an element on hover or keyboard focus.',
  },

  example: {
    ru: <Source language="tsx" code={usage.ru} />,
    en: <Source language="tsx" code={usage.en} />,
  },
  variantCode: {
    ru: variantCode('Данные с 1 по 30 июня', 'Отчёт за июнь'),
    en: variantCode('Data from June 1 to 30', 'June report'),
  },
  variants: { ru: 'Варианты', en: 'Variants' },
  placement: {
    ru: 'Выбирайте сторону, с которой подсказка оставит важные данные на виду. По умолчанию она появляется сверху. Если места мало, подсказка может сменить сторону.',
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
  overflow: {
    title: { ru: 'Обрезанный текст', en: 'Truncated text' },
    description: {
      ru: 'С `overflowOnly` подсказка появляется только при обрезке. Если текст снова помещается, подсказка исчезает. Чтобы прочитать название целиком, наведите указатель, перейдите к тексту клавишей Tab или удерживайте его полсекунды. Если удержание занято другим действием, задайте `longPress={false}`.',
      en: 'With `overflowOnly`, the tooltip appears only for clipped text and disappears when the text fits again. Hover, tab to the text or touch and hold for half a second to read it in full. Set `longPress={false}` if another action uses that gesture.',
    },
    example: { ru: fileExample, en: fileExample },
  },
  disabled: {
    title: { ru: 'Отключение подсказки', en: 'Disabling the hint' },
    description: {
      ru: 'Отключайте подсказку через `disabled`, если пояснение уже видно на странице. Сам элемент остаётся доступным.',
      en: 'Set `disabled` on the tooltip when the explanation is already visible on the page. The trigger remains available.',
    },
    example: {
      ru: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport, datesVisible }: { openReport: () => void, datesVisible: boolean }) {
  return (
    <Tooltip title="Данные с 1 по 30 июня" disabled={datesVisible}>
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}`,
      en: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport, datesVisible }: { openReport: () => void, datesVisible: boolean }) {
  return (
    <Tooltip title="Data from June 1 to 30" disabled={datesVisible}>
      <Button onClick={openReport}>June report</Button>
    </Tooltip>
  )
}`,
    },
  },
  placement: {
    title: { ru: 'Положение у края окна', en: 'Placement near an edge' },
    description: {
      ru: 'У края окна подсказка может сменить сторону, чтобы текст остался видимым. При `avoidCollisions={false}` выбранная сторона сохраняется, но часть текста может оказаться за границей окна.',
      en: 'Near a window edge, the tooltip can change sides to keep the text visible. Setting `avoidCollisions={false}` keeps the requested side but may clip the text.',
    },
    example: {
      ru: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip
      title="Данные с 1 по 30 июня"
      side="left" align="start" sideOffset={12} alignOffset={4} avoidCollisions={false}
    >
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}`,
      en: `import { Button, Tooltip } from '@quarelle/ui'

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
    },
  },
  anchor: {
    title: { ru: 'Привязка к другому элементу', en: 'Separate anchor' },
    description: {
      ru: 'Подсказку можно привязать к другому элементу через `anchor`. Например, при наведении на имя файла подсказка появляется у его значка.',
      en: 'Use `anchor` to position the tooltip relative to another element. For example, hovering a file name can show a tooltip next to its icon.',
    },
    example: {
      ru: `import { useRef } from 'react'
import { Tooltip } from '@quarelle/ui'

export function ReportFile() {
  const icon = useRef<HTMLSpanElement>(null)
  return (
    <Tooltip anchor={icon} title="Таблица CSV · 84 КБ">
      <span tabIndex={0}>
        <span ref={icon} aria-hidden>📄</span> Заказы за июнь.csv
      </span>
    </Tooltip>
  )
}`,
      en: `import { useRef } from 'react'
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
    },
  },
  cursor: {
    title: { ru: 'Следование за указателем', en: 'Follow the pointer' },
    description: {
      ru: 'Если элемент занимает много места, например на диаграмме, задайте `followCursor`, чтобы подсказка следовала за указателем мыши. При фокусе с клавиатуры или касании положение задаёт `anchor` либо сам элемент.',
      en: 'On a large surface such as a chart, `followCursor` keeps the tooltip near the mouse pointer. For keyboard and touch input, the tooltip uses `anchor` or the trigger itself.',
    },
    example: {
      ru: `import { Tooltip } from '@quarelle/ui'

export function WeeklyOrders() {
  return (
    <Tooltip followCursor arrow={false} sideOffset={14} title="128 заказов за неделю">
      <span tabIndex={0} role="img" aria-label="Заказы по дням недели"
        style={{ display: 'flex', alignItems: 'end', gap: 5 }}>
        {[12, 24, 16, 19, 27, 17, 13].map((count, day) => (
          <span key={day} style={{ width: 24, height: count * 2, background: 'currentColor' }} />
        ))}
      </span>
    </Tooltip>
  )
}`,
      en: `import { Tooltip } from '@quarelle/ui'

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
    },
  },
  interactive: {
    title: { ru: 'Выделение текста', en: 'Selecting text' },
    description: {
      ru: 'На подсказку можно перевести указатель, чтобы прочитать или скопировать текст. Разместите её так, чтобы она не перекрывала соседние кнопки. На переход по умолчанию отводится 150 мс. Увеличьте `closeDelay`, если расстояние до подсказки велико. Ссылки и команды размещайте в поповере.',
      en: 'Move the pointer onto the tooltip to read or copy its text. Keep nearby buttons clear. The default delay is 150 ms. Increase `closeDelay` for wider gaps. Use a popover for links and actions.',
    },
    example: {
      ru: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip
      title="Код отчёта: JUN-2026-128"
      closeDelay={400}
    >
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}`,
      en: `import { Button, Tooltip } from '@quarelle/ui'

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
    },
  },
  controlled: {
    title: { ru: 'Управление извне', en: 'Controlled visibility' },
    description: {
      ru: 'Если показ зависит от состояния приложения, управляйте видимостью через `open` и `onOpenChange`. Например, приложение может запомнить, что пользователь уже закрыл подсказку, и больше её не показывать.',
      en: 'When visibility depends on application state, use `open` and `onOpenChange`. For example, the application can remember that a user dismissed a hint and keep it hidden on later visits.',
    },
    example: {
      ru: `import { useState } from 'react'
import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  const [status, setStatus] = useState('ready')
  return (
    <>
      <Tooltip
        title="Данные с 1 по 30 июня"
        open={status === 'open'}
        onOpenChange={next => {
          if (status !== 'seen') setStatus(next ? 'open' : 'seen')
        }}
      >
        <Button onClick={openReport}>Отчёт за июнь</Button>
      </Tooltip>
      <Button disabled={status !== 'seen'} onClick={() => setStatus('ready')}>
        Сбросить пример
      </Button>
    </>
  )
}`,
      en: `import { useState } from 'react'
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
    },
  },
  initial: {
    title: { ru: 'Начальная видимость', en: 'Open on mount' },
    description: {
      ru: 'Свойство `defaultOpen` открывает подсказку при первом появлении элемента. После закрытия она снова доступна при наведении и фокусе.',
      en: 'Set `defaultOpen` to show the tooltip when its trigger first appears. After dismissal, hover or focus can open it again.',
    },
    example: {
      ru: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip
      title="Данные с 1 по 30 июня"
      defaultOpen
    >
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}`,
      en: `import { Button, Tooltip } from '@quarelle/ui'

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
    },
  },
  appearance: {
    title: { ru: 'Ширина и стрелка', en: 'Width and arrow' },
    description: {
      ru: '`maxWidth` задаёт предельную ширину. По умолчанию подсказка сужается, если у края окна места меньше. Длинные слова и имена файлов переносятся даже без пробелов. Если источник очевиден, стрелку можно скрыть через `arrow={false}`. Если для чтения нужна прокрутка, открывайте текст по нажатию в Popover. У Tooltip нет внутренней прокрутки, фокус остаётся на исходном элементе.',
      en: '`maxWidth` sets an upper limit. By default, the tooltip narrows to fit the available space near the edge of the window. Long words and file names wrap even without spaces. Hide the arrow with `arrow={false}` when the trigger is clear. If the text needs scrolling, open a Popover on click. Tooltip has no internal scrolling and focus stays on the trigger.',
    },
    example: {
      ru: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip
      title="В отчёт вошли все заказы с 1 по 30 июня, включая отменённые."
      maxWidth={180} arrow={false}
    >
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}`,
      en: `import { Button, Tooltip } from '@quarelle/ui'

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
    },
  },
  touch: {
    title: { ru: 'Удержание на сенсорном экране', en: 'Touch and hold' },
    description: {
      ru: 'Свойство `longPress` позволяет прочитать подсказку без запуска действия. Удержание в течение полусекунды открывает подсказку, короткое касание активирует элемент. Прокрутка или касание за его пределами закрывает подсказку.',
      en: 'Enable `longPress` to let people read the tooltip without activating the trigger. A half-second press opens the hint and a short tap activates the trigger. Scrolling or tapping elsewhere closes the hint.',
    },
    example: {
      ru: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip title="Данные с 1 по 30 июня" longPress>
      <Button onClick={openReport}>Отчёт за июнь</Button>
    </Tooltip>
  )
}`,
      en: `import { Button, Tooltip } from '@quarelle/ui'

export function ReportButton({ openReport }: { openReport: () => void }) {
  return (
    <Tooltip title="Data from June 1 to 30" longPress>
      <Button onClick={openReport}>June report</Button>
    </Tooltip>
  )
}`,
    },
  },
} satisfies DocsStates

export const api = {
  Tooltip: {
    title: [
      'Содержимое подсказки. С пустым значением она не откроется.',
      'Tooltip content. An empty value suppresses the tooltip.',
    ],
    children: [
      'Один элемент, который принимает ref и передаёт обработчики событий.',
      'A single element that forwards a ref and event handlers.',
    ],
    disabled: [
      'Отключает подсказку и сохраняет доступность элемента.',
      'Suppresses the hint while keeping the trigger usable.',
      'false',
    ],
    overflowOnly: [
      'Показывает подсказку только для обрезанного текста.',
      'Shows the hint only for clipped text.',
      'false',
    ],
    delayDuration: [
      'Задержка открытия в миллисекундах. Если вернуть указатель на тот же элемент во время затухания, подсказка появится без повторного ожидания.',
      'Opening delay in milliseconds. Returning to the same trigger during fade-out resumes the tooltip without another delay.',
      '200',
    ],
    longPress: [
      'Открывает подсказку долгим касанием.',
      'Opens on touch and hold.',
      'overflowOnly',
    ],
    interactive: [
      'Позволяет навести указатель на подсказку и выделить текст.',
      'Allows the pointer to enter the tooltip and select text.',
      'true',
    ],
    closeDelay: [
      'Задержка закрытия в миллисекундах после ухода указателя.',
      'Closing delay in milliseconds after pointer leave.',
      'interactive ? 150 : 0',
    ],
    side: field.tooltipSide,
    align: [
      'Выравнивание вдоль выбранной стороны.',
      'Alignment along the preferred side.',
      "'center'",
    ],
    sideOffset: [
      'Расстояние от опорного элемента в пикселях.',
      'Distance from the anchor in pixels.',
      '6',
    ],
    alignOffset: [
      'Смещение вдоль стороны в пикселях.',
      'Offset along the side in pixels.',
      '0',
    ],
    avoidCollisions: [
      'Разрешает сдвиг и смену стороны у края окна.',
      'Allows shifting and flipping near the viewport edge.',
      'true',
    ],
    anchor: [
      'Привязывает положение к другому элементу.',
      'Positions the tooltip relative to another element.',
    ],
    followCursor: [
      'При наведении следует за указателем мыши.',
      'Follows the mouse pointer on hover.',
      'false',
    ],
    arrow: [
      'Показывает стрелку к опорному элементу.',
      'Shows the arrow pointing to the anchor.',
      'true',
    ],
    maxWidth: [
      'Предел в пикселях или единицах CSS. При включённой коррекции ширину также ограничивает доступное место.',
      'Maximum width in pixels or CSS units. Collision avoidance also limits the width to the available space.',
    ],
    open: [
      'Видимость при управлении из приложения.',
      'Visibility when controlled by the application.',
    ],
    defaultOpen: [
      'Начальная видимость при внутреннем управлении.',
      'Initial uncontrolled visibility.',
      'false',
    ],
    onOpenChange: [
      'Получает запрос на открытие или закрытие.',
      'Receives requests to open or close.',
    ],
    shown: [
      'Устарело. Для управления видимостью используйте open и onOpenChange.',
      'Deprecated. Use open and onOpenChange for controlled visibility.',
    ],
  },
} satisfies ApiSections
