// MenuSections: текущий уровень меню с разделами (ADR 0079). Новый уровень приезжает
// сдвигом, уходящий — снимок разметки в отдельном слое; окно подстраивает размер под
// уровень переходом. Строка «назад», скелет загрузки и повтор после отказа. Состояние
// разделов ведёт ядро (`useMenuSections`), пункты уровня рисует `children`.
import { usePopupScroller } from '../scroll/useScrollFade'
import {
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useId,
  useRef,
  useState,
} from 'react'

import { Menu } from '@base-ui/react/menu'
import clsx from 'clsx'

import { rejectionText } from '../../../../runtime/async/src/thenable'
import { useIsomorphicLayoutEffect } from '../../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useLoadErrorStub } from '../../../stub/src/States'
import { useUiIcons } from '../../../icons/src/uiIcons'
import { PopupSkeletonRows } from '../results/PopupSkeletonRows'
import { MenuRow } from './MenuParts'
import {
  LEVEL_GHOST_CLASSES,
  useFitToLevel,
  usePopupLevels,
} from '../levels/PopupLevels'

import levelStyles from '../levels/PopupLevels.module.css'

/** Уровень меню с разделами для вида (ADR 0079). */
interface MenuLevelModel<TAction> {
  path: readonly string[]
  title?: string
  closeOnSelect?: boolean
  items:
    | { status: 'loading' }
    | { status: 'done'; items: TAction[] }
    | { status: 'failed'; error: unknown }
}

/** Разделы открытого меню — то, что вид берёт у состояния разделов. */
export interface MenuSectionsModel<TAction> {
  level: MenuLevelModel<TAction>
  depth: number
  direction: 'forward' | 'back' | null
  /** Пункт, на который вернуть фокус при возврате на уровень. */
  returnTo?: string
  levelRef: RefObject<HTMLDivElement | null>
  ghostRef: RefObject<HTMLDivElement | null>
  retry?: () => void
}

interface MenuSectionsProps<TAction> {
  sections: MenuSectionsModel<TAction>
  /** Подпись строки «назад» к разделу выше. */
  backLabel: string
  panelFocus?: RefObject<HTMLElement | null>
  /** Подпись строки отказа загрузки раздела. */
  failedLabel: string
  retryLabel?: string
  onBack: (event: MouseEvent<HTMLElement>) => void
  /** Пункты загруженного уровня. */
  children: (actions: TAction[], closeOnSelect?: boolean) => ReactNode
}

/** Shared navigation for declarative sections and the grid handle. */
export function useSectionPath(reachableDepth?: (path: string[]) => number) {
  const { go, levelRef, ghostRef, direction } = usePopupLevels()
  const [path, setPath] = useState<string[]>([])
  const [returnTo, setReturnTo] = useState<string>()
  // Reconcile before rendering commands. A later update must not reopen an old branch.
  const depth = reachableDepth?.(path) ?? path.length
  if (depth < path.length) {
    setPath(path.slice(0, depth))
    setReturnTo(undefined)
  }
  function enter(id: string) {
    go('forward')
    setReturnTo(undefined)
    setPath([...path, id])
  }
  function back() {
    if (!path.length) return false
    go('back')
    setReturnTo(path[path.length - 1])
    setPath(path.slice(0, -1))
    return true
  }
  return {
    path,
    enter,
    back,
    model: { depth: path.length, levelRef, ghostRef, direction, returnTo },
  }
}

function SectionError({
  title,
  reason,
  retryLabel,
  retry,
}: {
  title: string
  reason?: string
  retryLabel: string
  retry?: () => void
}) {
  const errorId = useId()
  const stub = useLoadErrorStub(
    { title, description: reason, size: 'compact' },
    {
      label: retryLabel,
      onClick: retry,
      wrapAction: button => (
        <Menu.Item
          render={button}
          nativeButton
          closeOnClick={false}
          aria-describedby={errorId}
          data-section-failed=""
        />
      ),
    },
  )
  return (
    <div data-section-error="">
      {stub}
      {retry && (
        <span id={errorId} hidden>
          {[title, reason].filter(Boolean).join(' ')}
        </span>
      )}
    </div>
  )
}

const SKELETON_ROWS = 3

export const MenuSections = <TAction,>({
  sections,
  backLabel,
  panelFocus,
  failedLabel,
  retryLabel = 'Retry',
  onBack,
  children,
}: MenuSectionsProps<TAction>) => {
  const { menuBack: BackIcon } = useUiIcons()
  const wrapRef = useRef<HTMLDivElement>(null)
  const scroller = usePopupScroller()
  const { level, depth, direction, returnTo, levelRef, ghostRef } = sections
  const levelKey = JSON.stringify(level.path)
  const loaded = level.items.status === 'done' ? level.items.items : null

  useFitToLevel(wrapRef, levelRef, levelKey)

  // Фокус после смены уровня: вход — первый пункт, возврат — пункт, из которого вошли.
  useIsomorphicLayoutEffect(() => {
    if (!direction) return
    const current = levelRef.current
    const target =
      panelFocus?.current ||
      (returnTo &&
        current?.querySelector<HTMLElement>(
          `[data-action-id="${CSS.escape(returnTo)}"]`,
        )) ||
      current?.querySelector<HTMLElement>(
        '[role^="menuitem"]:not([data-menu-back]):not([aria-disabled="true"]):not([data-disabled])',
      ) ||
      current?.querySelector<HTMLElement>('[data-menu-back]')
    // Кадром позже: Base UI после смены списка подсвечивает пункт по прежнему номеру.
    const frame = requestAnimationFrame(() =>
      target?.focus({ preventScroll: true }),
    )
    return () => cancelAnimationFrame(frame)
  }, [levelKey, direction, returnTo, levelRef, panelFocus, level.items.status])

  const error = level.items.status === 'failed' ? level.items.error : undefined
  const errorText = error === undefined ? undefined : rejectionText(error)

  return (
    <div ref={wrapRef} className={levelStyles.sections} data-menu-sections="">
      <div
        ref={ghostRef}
        className={levelStyles.ghostHost}
        data-menu-ghost=""
        {...LEVEL_GHOST_CLASSES}
      />
      <div
        key={levelKey}
        ref={levelRef}
        className={clsx(
          levelStyles.movingLevel,
          direction === 'forward' && levelStyles.enterForward,
          direction === 'back' && levelStyles.enterBack,
        )}
        data-menu-level={depth}
      >
        <div className={levelStyles.viewport}>
          {depth > 0 && (
            <MenuRow
              wrap
              render={
                panelFocus ? (
                  <button type="button" onClick={onBack} />
                ) : (
                  <Menu.Item closeOnClick={false} onClick={onBack} />
                )
              }
              className={levelStyles.heading}
              aria-label={backLabel}
              data-menu-back=""
              icon={<BackIcon width={16} height={16} />}
              label={level.title}
            />
          )}
          <div {...scroller}>
            {level.items.status === 'loading' && (
              <PopupSkeletonRows count={SKELETON_ROWS} data-menu-skeleton="" />
            )}
            {level.items.status === 'failed' && (
              <SectionError
                title={failedLabel}
                reason={errorText}
                retryLabel={retryLabel}
                retry={sections.retry}
              />
            )}
            {loaded && children(loaded, level.closeOnSelect)}
          </div>
        </div>
      </div>
    </div>
  )
}
