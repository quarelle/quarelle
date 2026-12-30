import { version } from 'react'
import { version as domVersion } from 'react-dom'
import { expect } from 'vitest'
import { cleanup, render } from 'vitest-browser-react/pure'
import { onReactCommit } from '../../examples/storybook/shared/__tests__/reactCommits'

export async function verifyRenderer() {
  expect(version).toMatch(/^18\./)
  expect(domVersion).toBe(version)
  const tags: number[] = []
  onReactCommit(root => tags.push((root as typeof root & { tag: number }).tag))
  try {
    const screen = await render(<span>first</span>)
    expect(screen.container.textContent).toBe('first')
    await screen.rerender(<span>second</span>)
    expect(screen.container.textContent).toBe('second')
    await screen.unmount()
    expect(screen.container.childElementCount).toBe(0)
    expect(tags.length).toBeGreaterThanOrEqual(3)
    expect([...new Set(tags)]).toEqual([1])
  } finally {
    onReactCommit(undefined)
    await cleanup()
  }
}
