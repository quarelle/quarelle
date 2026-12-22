import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNestedPopupRef } from '../../../ui/popup/src/surface/nestedPopup'
import { useUiPortalContainer } from '../../../ui/theme/src/portalContainer'
import {
  usePortalThemeClass,
  usePortalThemeData,
} from '../../../ui/theme/src/portalTheme'
import { useIsomorphicLayoutEffect } from '../../../runtime/react/src/useIsomorphicLayoutEffect'

export function useOptionPortal() {
  const container = useUiPortalContainer()
  const theme = usePortalThemeClass()
  const data = usePortalThemeData()
  const register = useNestedPopupRef()
  const [target, setTarget] = useState<HTMLElement | null>(null)
  const [host, setHost] = useState<HTMLDivElement | null>(null)

  const attach = useCallback(
    (node: HTMLDivElement | null) => {
      register(node)
      setHost(node)
    },
    [register],
  )
  useIsomorphicLayoutEffect(() => {
    setTarget(
      (container && 'current' in container ? container.current : container) ??
        document.body,
    )
  }, [container])

  return {
    host,
    portal:
      target &&
      createPortal(
        <div
          {...data}
          className={theme}
          ref={attach}
          style={{
            ...data.style,
            position: 'relative',
            zIndex: 'var(--qrl-comp-z-index-popup, 1499)',
          }}
        />,
        target,
      ),
  }
}
