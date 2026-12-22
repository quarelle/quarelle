/* global document, URLSearchParams, location, MutationObserver */
import { createElement } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './sorted.js'

const host = document.getElementById('root')
const original = host.firstElementChild
const params = new URLSearchParams(location.search)
if (params.has('orders')) {
  host.replaceChildren()
  import('./orders.jsx').then(({ Orders }) =>
    createRoot(host).render(createElement(Orders)),
  )
} else {
  const root = hydrateRoot(host, createElement(App), {
    onRecoverableError(error) {
      throw error
    },
  })
  document.getElementById('drag').onclick = async () =>
    root.render(createElement((await import('./draggable.js')).App))
  document.getElementById('context').onclick = () => import('./probe.js')
  host.dataset.hydrated = String(
    !!original && host.firstElementChild === original,
  )
  new MutationObserver(() => {
    if (!original?.isConnected) host.dataset.hydrated = 'false'
  }).observe(host, { childList: true })
}
