import ReactDOM from 'react-dom'
import client from 'react-dom/client'
import type { ReactElement } from 'react'

// vitest-browser-react calls the default client's createRoot inside render().
// Only the isolated legacy project uses this bridge, including rerender and cleanup.
const dom = ReactDOM as typeof ReactDOM & {
  render(element: ReactElement, container: Element): void
  unmountComponentAtNode(container: Element): boolean
}

function legacyCall(fn: () => void) {
  const report = console.error
  console.error = (...args) => {
    if (
      /^Warning: (ReactDOM.render is no longer supported in React 18|unmountComponentAtNode is deprecated|ReactDOM.unmountComponentAtNode is deprecated)/.test(
        String(args[0]),
      )
    )
      return
    report(...args)
  }
  try {
    fn()
  } finally {
    console.error = report
  }
}

Object.assign(client, {
  createRoot(container: Element) {
    return {
      render(element: ReactElement) {
        legacyCall(() => dom.render(element, container))
      },
      unmount() {
        legacyCall(() => dom.unmountComponentAtNode(container))
      },
    }
  },
})
