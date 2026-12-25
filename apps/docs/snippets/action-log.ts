import type { OnDebugAction } from '@quarelle/core'

const recent: string[] = []

/** Keeps the last 50 actions, so an error report can show what came before it. */
export const rememberAction: OnDebugAction = ({
  plugin,
  action,
  source,
  phase,
}) => {
  recent.push([plugin, action, source, phase].filter(Boolean).join(' '))
  if (recent.length > 50) recent.shift()
}

export const recentActions = () => [...recent]
