import { useState } from 'react'
import { expect, test } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'

import { Checkbox, CheckboxGroup, RadioGroup, Switch } from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const kinds = ['Checkbox', 'CheckboxGroup', 'Radio', 'Switch'] as const
const phrase = 'Получать уведомления об изменениях расписания всех встреч'

function Choice({
  kind,
  label,
}: {
  kind: (typeof kinds)[number]
  label: string
}) {
  const [checked, setChecked] = useState(false)
  switch (kind) {
    case 'Checkbox':
      return (
        <Checkbox checked={checked} onCheckedChange={setChecked}>
          {label}
        </Checkbox>
      )
    case 'CheckboxGroup':
      return (
        <CheckboxGroup aria-label="Notifications">
          <CheckboxGroup.Item value="a">{label}</CheckboxGroup.Item>
        </CheckboxGroup>
      )
    case 'Radio':
      return (
        <RadioGroup aria-label="Notifications">
          <RadioGroup.Item value="a">{label}</RadioGroup.Item>
        </RadioGroup>
      )
    case 'Switch':
      return <Switch>{label}</Switch>
  }
}

async function setup(kind: (typeof kinds)[number], label: string) {
  const { container } = await render(
    <div className="qrl-theme" style={{ width: 192 }}>
      <Choice kind={kind} label={label} />
    </div>,
  )
  const host = container.firstElementChild as HTMLElement
  const control = host.querySelector<HTMLElement>('[aria-checked]')!
  const caption = (
    control.closest('label') ?? control.parentElement!.querySelector('label')!
  ).lastElementChild as HTMLElement
  return { host, control, caption }
}

test.each(kinds)(
  'CLA1: %s aligns to the first line at different widths and font sizes',
  async kind => {
    const { host, control, caption } = await setup(
      kind,
      'Benachrichtigungseinstellungen',
    )
    const initial = control.getBoundingClientRect()
    for (const width of [192, 640]) {
      host.style.width = width + 'px'
      for (const font of [13, 22]) {
        host.style.setProperty('--qrl-comp-choice-label-font-size', font + 'px')
        const box = control.getBoundingClientRect()
        const text = caption.getBoundingClientRect()
        const line = parseFloat(getComputedStyle(caption).lineHeight)
        expect(box.width).toBe(initial.width)
        expect(box.height).toBe(initial.height)
        expect(host.scrollWidth).toBe(host.clientWidth)
        expect(Math.round(text.height / line) > 1).toBe(width === 192)
        expect(box.top + box.height / 2).toBeCloseTo(text.top + line / 2, 1)
      }
    }
  },
)

test.each(kinds)(
  'CLA2: %s activates from the last line and remains keyboard accessible',
  async kind => {
    const { control, caption } = await setup(kind, phrase)
    expect(getComputedStyle(caption).cursor).toBe('pointer')
    const range = document.createRange()
    range.selectNodeContents(caption)
    const lines = [...range.getClientRects()]
    expect(lines.length).toBeGreaterThan(1)
    const last = lines.at(-1)!
    const box = caption.getBoundingClientRect()
    await userEvent.tab()
    expect(document.activeElement).toBe(control)
    expect(control.getAttribute('aria-checked')).toBe('false')
    await userEvent.click(caption, {
      position: {
        x: last.left - box.left + 3,
        y: last.top - box.top + last.height / 2,
      },
    })
    expect(control.getAttribute('aria-checked')).toBe('true')
    control.focus()
    await userEvent.keyboard(' ')
    expect(control.getAttribute('aria-checked')).toBe(
      kind === 'Radio' ? 'true' : 'false',
    )
  },
)
