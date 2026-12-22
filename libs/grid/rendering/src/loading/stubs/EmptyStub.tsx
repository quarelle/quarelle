/**
 * Заглушка пустой таблицы по записи реестра (ADR 0123): тексты — из `localization`,
 * иллюстрация и иконка действия — из `icons`; своя заглушка приложения из пропа
 * `stubs` заменяет вид, получая действие записи и ошибку загрузки.
 */
import { useUiComponent } from '../../controls/components'
import { useEffect, useRef, useState } from 'react'

import { useLocalization } from '../../../../engine/src/localization'
import { useIsomorphicLayoutEffect } from '../../../../../runtime/react/src/useIsomorphicLayoutEffect'
import { useLatest } from '../../../../../runtime/react/src/useLatest'
import {
  ILLUSTRATION_SIZE,
  LOAD_ERROR_STUB,
  type StubContext,
  type StubEntry,
  type StubRender,
} from '../../../../engine/src/stubs'
import { Button as BuiltinButton } from '../../../../../ui/button/src'
import { useIconElement } from '../../icons'
import { EmptyState, LoadErrorState, Stub } from '../../../../../ui/stub/src'

interface EmptyStubProps {
  entry: StubEntry
  context: StubContext
  render?: StubRender
  className?: string
}

/**
 * Место заглушки под шапкой — видимая область без шапки и футера: заглушка в теле
 * занимает его, и иллюстрация `Stub` прячется, когда в нём не умещается.
 */
const useBodyRoom = (enabled: boolean) => {
  const ref = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState<number>()
  useIsomorphicLayoutEffect(() => {
    const scroller = enabled
      ? ref.current?.closest<HTMLElement>('.data-grid__container')
      : null
    if (!scroller) return
    const head = scroller.querySelector<HTMLElement>('.data-grid__head')
    const footer = scroller.querySelector<HTMLElement>('.data-grid__footer')
    const measure = () =>
      setRoom(
        scroller.clientHeight -
          (head?.offsetHeight ?? 0) -
          (footer?.offsetHeight ?? 0),
      )
    // Первая высота нужна до отрисовки. Изменения внутри ResizeObserver
    // могут снова поменять размер области через появление полосы прокрутки.
    measure()
    let frame = 0
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    })
    for (const node of [scroller, head, footer])
      if (node) observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [enabled])
  return [ref, room] as const
}

export const EmptyStub = ({
  entry,
  context,
  render,
  className,
}: EmptyStubProps) => {
  const Button = useUiComponent('Button', BuiltinButton)
  const labels = useLocalization()
  const [bodyRef, bodyRoom] = useBodyRoom(
    entry.placement === 'body' && render === undefined,
  )
  const action = entry.action?.(context, labels)
  const actionIcon = useIconElement(action?.icon, 16, true)
  const media = useIconElement(entry.media, entry.mediaSize)
  const actionRef = useRef<HTMLButtonElement>(null)
  const focusOnMount = useLatest(action?.focusOnMount)
  // Только при появлении заглушки: запрос фокуса одноразовый.
  useEffect(() => {
    if (focusOnMount.current?.()) actionRef.current?.focus()
  }, [focusOnMount])
  const marks = {
    'data-testid': entry.testId ?? `${entry.id}-stub`,
    'data-stub': entry.id,
  }

  if (render !== undefined) {
    return (
      <div className={className} {...marks}>
        {typeof render === 'function'
          ? render({ action: action?.run, error: context.loadError.error })
          : render}
      </div>
    )
  }

  const common = {
    ...marks,
    ref: bodyRef,
    className,
    style: bodyRoom === undefined ? undefined : { height: bodyRoom },
    title: entry.title(labels),
    description: entry.description?.(context),
  }
  if (entry === LOAD_ERROR_STUB) {
    // Ошибку первой загрузки уже объявляет грид (ADR 0096).
    return (
      <LoadErrorState
        {...common}
        role={undefined}
        retryLabel={action?.label}
        onRetry={action?.run}
        pending={action?.pending}
        retryTestId={action?.testId}
      />
    )
  }

  const actionNode = action && (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
    <Button
      ref={actionRef}
      pending={action.pending}
      onClick={action.run}
      start={actionIcon}
      data-testid={action.testId}
    >
      {action.label}
    </Button>
  )
  if (
    entry.media === 'emptyState' &&
    entry.mediaSize === ILLUSTRATION_SIZE &&
    !entry.mediaColor
  )
    return <EmptyState {...common} action={actionNode} />
  return (
    <Stub
      {...common}
      action={actionNode}
      media={
        media && (
          <span style={{ display: 'contents', color: entry.mediaColor }}>
            {media}
          </span>
        )
      }
    />
  )
}
