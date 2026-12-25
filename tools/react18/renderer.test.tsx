import { version } from 'react'
import { expect, test } from 'vitest'
import { render } from 'vitest-browser-react'
import { onReactCommit } from '../../examples/storybook/shared/__tests__/reactCommits'

test('React 18 commits through the requested root on mount, update and teardown', async context => {
  expect(version).toMatch(/^18\./)
  const legacy = context.task.file.projectName?.includes('legacy')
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
    expect([...new Set(tags)]).toEqual([legacy ? 0 : 1])
  } finally {
    onReactCommit(undefined)
  }
})
