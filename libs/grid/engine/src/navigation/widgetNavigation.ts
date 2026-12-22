import {
  logError,
  type LoggerHost,
} from '../../../../runtime/diagnostics/src/logger'
/** Public destinations handled by the table's mounted widget presentations. */
export type WidgetTarget =
  { widget: 'settings'; section: string } | { widget: 'quickSearch' }

export type NavigationResult = 'opened' | 'unavailable' | 'cancelled' | 'failed'
export interface NavigationOrigin {
  origin: HTMLElement
  /** Stable return target for a trigger inside a closing popup. */
  returnFocus?: HTMLElement
}

export interface WidgetDestination {
  canOpen(target: WidgetTarget): boolean
  open(
    target: WidgetTarget,
    source: NavigationOrigin,
    signal: AbortSignal,
  ): Promise<NavigationResult>
}

/** Navigation scoped to one table. Only the most recent request may complete. */
export interface WidgetNavigation {
  /** Check current availability without opening or loading the destination. */
  canOpen(target: WidgetTarget): boolean
  /** Request a transition and resolve with its outcome, including failures. */
  open(
    target: WidgetTarget,
    source: NavigationOrigin,
  ): Promise<NavigationResult>
  /** Replace the current destination. Dispose this registration on unmount. */
  register(
    widget: WidgetTarget['widget'],
    handler: WidgetDestination,
  ): () => void
}

type Widget = WidgetTarget['widget']
type Registration = { handler: WidgetDestination }
type Declaration = {
  canOpen: WidgetDestination['canOpen']
  load: () => Promise<unknown>
}
type Owner = Registration | Declaration
interface Request {
  owner: Owner
  controller: AbortController
  mounted?: (registration: Registration) => void
}

const installers = new WeakMap<
  WidgetNavigation,
  (widget: Widget, owner: Owner) => () => void
>()

/** Internal bridge for the built-in lazy toolbar. */
export function declareLazyWidget(
  navigation: WidgetNavigation,
  widget: Widget,
  canOpen: Declaration['canOpen'],
  load: Declaration['load'],
) {
  const install = installers.get(navigation)
  if (!install) throw Error('Unknown widget navigation instance')
  return install(widget, { canOpen, load })
}

export function createWidgetNavigation(
  host: LoggerHost = {},
): WidgetNavigation {
  const owners = new Map<Widget, Owner>()
  let pending: Request | undefined

  function install(widget: Widget, owner: Owner) {
    const previous = owners.get(widget)
    if (previous && 'handler' in previous && 'load' in owner) return () => {}
    owners.set(widget, owner)
    if (pending && pending.owner === previous) {
      if ('handler' in owner && 'load' in previous) {
        pending.owner = owner
        pending.mounted?.(owner)
      } else pending.controller.abort()
    }
    return () => {
      if (owners.get(widget) !== owner) return
      owners.delete(widget)
      if (pending?.owner === owner) pending.controller.abort()
    }
  }

  function available(owner: Owner, target: WidgetTarget) {
    return ('handler' in owner ? owner.handler : owner).canOpen(target)
  }

  async function dispatch(
    request: Request,
    target: WidgetTarget,
    source: NavigationOrigin,
  ): Promise<NavigationResult> {
    const {
      owner,
      controller: { signal },
    } = request
    if (!available(owner, target)) return 'unavailable'
    if (signal.aborted) return 'cancelled'
    if ('handler' in owner) return owner.handler.open(target, source, signal)
    const ready = new Promise<Registration>(resolve => {
      request.mounted = resolve
    })
    const [registration] = await Promise.all([ready, owner.load()])
    if (signal.aborted) return 'cancelled'
    if (!registration.handler.canOpen(target)) return 'unavailable'
    return registration.handler.open(target, source, signal)
  }

  function report(target: WidgetTarget, error: unknown) {
    logError(
      host,
      `Widget navigation (${target.widget}): ${String(error)}`,
      `navigation:${target.widget}:${String(error)}`,
    )
  }

  const navigation: WidgetNavigation = {
    register: (widget, handler) => install(widget, { handler }),
    canOpen(target) {
      const owner = owners.get(target.widget)
      try {
        return !!owner && available(owner, target)
      } catch (error) {
        report(target, error)
        return false
      }
    },
    async open(target, source) {
      pending?.controller.abort()
      const owner = owners.get(target.widget)
      if (!owner) return 'unavailable'
      const controller = new AbortController()
      const request: Request = { owner, controller }
      pending = request
      const cancelled = new Promise<'cancelled'>(resolve => {
        controller.signal.addEventListener(
          'abort',
          () => resolve('cancelled'),
          { once: true },
        )
      })
      try {
        const result = await Promise.race([
          cancelled,
          dispatch(request, target, source),
        ])
        return controller.signal.aborted ? 'cancelled' : result
      } catch (error) {
        if (controller.signal.aborted) return 'cancelled'
        report(target, error)
        return 'failed'
      } finally {
        if (pending === request) pending = undefined
      }
    },
  }
  installers.set(navigation, install)
  return navigation
}
