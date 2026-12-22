import { type ComponentType, useRef } from 'react'
import { PanelProvider } from '../../engine/src/panels/panelContext'
import type { ToolbarComponentProps } from '../../engine/src/assembly/createSlots'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'
// Custom panels can wrap or change height as application state changes.
export function CustomPanel({
  table,
  offset,
  component: Layout,
}: ToolbarComponentProps & {
  offset: '--qrl-comp-toolbar-offset' | '--qrl-comp-status-bar-offset'
  component: ComponentType<ToolbarComponentProps>
}) {
  const ref = useRef<HTMLDivElement>(null)
  useIsomorphicLayoutEffect(() => {
    const element = ref.current
    const frame = element?.parentElement
    if (!element || !frame) return
    const update = () =>
      frame.style.setProperty(offset, element.offsetHeight + 'px')
    update()
    // The grid observes its own viewport. Resize it outside the observer delivery.
    let pending: number | undefined
    const observer = new ResizeObserver(() => {
      if (pending !== undefined) return
      pending = requestAnimationFrame(() => {
        pending = undefined
        update()
      })
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      if (pending !== undefined) cancelAnimationFrame(pending)
      frame.style.removeProperty(offset)
    }
  }, [offset])
  return (
    <div
      ref={ref}
      data-status-bar-layout={
        offset === '--qrl-comp-status-bar-offset' ? 'full' : undefined
      }
    >
      <PanelProvider table={table}>
        <Layout table={table} />
      </PanelProvider>
    </div>
  )
}
