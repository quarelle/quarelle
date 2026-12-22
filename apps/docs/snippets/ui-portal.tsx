import { useRef } from 'react'
import { Button, UiPortalProvider } from '@quarelle/ui'

export function Actions() {
  const host = useRef<HTMLDivElement>(null)
  return (
    <section className="dark">
      <UiPortalProvider value={host}>
        <Button tooltip="Save changes">Save</Button>
      </UiPortalProvider>
      <div ref={host} />
    </section>
  )
}
