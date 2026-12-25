/* global document, URLSearchParams, location, MutationObserver */
import { createElement } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './sorted.js'

const host = document.getElementById('root')
const original = host.querySelector('[data-qrl-grid]')
const params = new URLSearchParams(location.search)
if (params.has('flow')) {
  host.replaceChildren()
  import('./flows.jsx').then(({ Flows }) =>
    createRoot(host).render(createElement(Flows, { name: params.get('flow') })),
  )
} else if (params.has('export')) {
  host.replaceChildren()
  import('./export.jsx').then(({ ExportGrid }) =>
    createRoot(host).render(createElement(ExportGrid)),
  )
} else if (params.has('orders')) {
  host.replaceChildren()
  import('./orders.jsx').then(({ Orders }) =>
    createRoot(host).render(createElement(Orders)),
  )
} else {
  // The virtualized column cells appear only after measurement.
  const header = host.querySelector('.data-grid__head-row')
  host.addEventListener(
    'click',
    () => {
      host.dataset.headerPreserved = String(!!header && host.contains(header))
    },
    { capture: true, once: true },
  )
  const root = hydrateRoot(host, createElement(App), {
    onRecoverableError(error) {
      throw error
    },
  })
  document.getElementById('drag').onclick = async () =>
    root.render(createElement((await import('./draggable.js')).App))
  document.getElementById('context').onclick = () => import('./probe.js')
  host.dataset.hydrated = String(
    !!original && host.querySelector('[data-qrl-grid]') === original,
  )
  new MutationObserver(() => {
    if (!original?.isConnected) host.dataset.hydrated = 'false'
  }).observe(host, { childList: true, subtree: true })
}
