// @vitest-environment happy-dom
import { act, createRef } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'

import { useForwardedNode } from '../src/assignRef'

it('releases the previous ref on replacement and clears both refs on unmount', () => {
  const own = createRef<HTMLDivElement>()
  const external = createRef<HTMLDivElement>()
  const cleanup = vi.fn()
  const callback = vi.fn(() => cleanup)
  function View({ object }: { object: boolean }) {
    return <div ref={useForwardedNode(own, object ? external : callback)} />
  }
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  const root = createRoot(document.createElement('div'))
  try {
    act(() => root.render(<View object={false} />))
    const node = own.current
    expect(node).toBeInstanceOf(HTMLDivElement)
    expect(callback).toHaveBeenCalledWith(node)
    act(() => root.render(<View object />))
    expect(cleanup).toHaveBeenCalledTimes(1)
    expect(callback).toHaveBeenCalledTimes(1)
    expect(own.current).toBe(node)
    expect(external.current).toBe(node)
  } finally {
    act(() => root.unmount())
    vi.unstubAllGlobals()
  }
  expect(own.current).toBeNull()
  expect(external.current).toBeNull()
})
