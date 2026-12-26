import { useEffect, useRef } from 'react'

import { logWarn, shouldLog } from '../../../runtime/diagnostics/src/logger'

/**
 * Включённое состояние скринридеру передаёт подпись (ADR 0129, §5): `active` сменился, а
 * доступное имя нет и своего `aria-pressed`/`aria-expanded`/`aria-checked` нет —
 * предупреждение в разработке.
 */
export const useActiveNameCheck = (
  active: boolean | undefined,
  name: string | undefined,
  hasState: boolean,
) => {
  const previous = useRef<{ active?: boolean; name?: string } | null>(null)
  useEffect(() => {
    const was = previous.current
    previous.current = { active, name }
    if (
      !was ||
      active === undefined ||
      was.active === undefined ||
      was.active === active ||
      was.name !== name ||
      hasState ||
      !shouldLog({}, 'warn')
    ) {
      return
    }
    logWarn(
      {},
      `button "${name ?? ''}": active changed but the accessible name did not, so a screen reader does not learn about the new state; put it in label or aria-label`,
      `active-name:${name ?? ''}`,
    )
  }, [active, name, hasState])
}
