import { useEffect, useRef, useState } from 'react'
import { expect, userEvent } from 'storybook/test'

import {
  settle,
  until,
} from '../../../../examples/storybook/shared/__mocks__/playWait'

/** Отдельный таймер на каждый пример, исход операции не меняет спиннер (ADR 0250). */
export const useAsyncAction = (duration = 1500) => {
  const [pending, setPending] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return {
    pending,
    'data-async-example': '',
    onClick: () => {
      setPending(true)
      timer.current = setTimeout(() => setPending(false), duration)
    },
  }
}

export const playAsyncAction = async (canvas: HTMLElement, count: number) => {
  const buttons = [
    ...canvas.querySelectorAll<HTMLButtonElement>('button[data-async-example]'),
  ]
  expect(buttons).toHaveLength(count)
  const spinner = (button: HTMLElement) =>
    button.querySelector('[data-pending-spinner]')
  for (const button of buttons) {
    await userEvent.click(button)
    await until(() => expect(button).toHaveAttribute('aria-busy', 'true'))
    expect(spinner(button)).toHaveAttribute('data-phase', 'pending')
    await userEvent.click(button)
    expect(button).toHaveAttribute('aria-busy', 'true')
  }
  for (const button of buttons) {
    await until(() => expect(button).not.toHaveAttribute('aria-busy'))
    await until(() => expect(spinner(button)).toBeNull())
    expect(button.querySelector('[data-failure-indicator]')).toBeNull()
  }
  buttons.at(-1)?.blur()
  await settle()
}
