import { useEffect, useLayoutEffect, useRef, useState, type Ref } from 'react'
import { Alert, Button } from '@quarelle/ui'
import styles from '../UI.Alert.module.css'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'

const messages = {
  row: {
    ru: [
      'Удалить строку 12?',
      'Восстановить данные строки не получится.',
      'Оставить строку',
      'Удалить строку',
      'Строка 12 удалена',
    ],
    en: [
      'Delete row 12?',
      'The row data cannot be recovered.',
      'Keep row',
      'Delete row',
      'Row 12 deleted',
    ],
  },
  edits: {
    ru: [
      'Сбросить правки в черновике?',
      'Несохранённые изменения будут потеряны без возможности восстановления.',
      'Оставить правки',
      'Сбросить правки',
      'Правки сброшены',
    ],
    en: [
      'Discard changes to the draft?',
      'Unsaved changes will be lost and cannot be recovered.',
      'Keep changes',
      'Discard changes',
      'Changes discarded',
    ],
  },
  document: {
    ru: [
      'Удалить документ «Отчёт»?',
      'Документ и историю изменений нельзя будет восстановить.',
      'Оставить документ',
      'Удалить документ',
      'Документ «Отчёт» удалён',
    ],
    en: [
      'Delete “Report”?',
      'The document and its revision history cannot be recovered.',
      'Keep document',
      'Delete document',
      '“Report” deleted',
    ],
  },
} as const
type Kind = keyof typeof messages

export function Confirmation({
  kind,
  keepRef,
  onKeep,
  onConfirm,
  pending = false,
}: {
  kind: Kind
  keepRef: Ref<HTMLButtonElement>
  onKeep: () => void
  onConfirm: () => void
  pending?: boolean
}) {
  const [title, description, keep, confirm] = messages[kind][useStoryLocale()]
  return (
    <Alert
      tone="warning"
      layout="stacked"
      title={title}
      description={description}
      action={
        <div className={styles.actions}>
          <Button
            ref={keepRef}
            disabled={pending}
            variant="ghost"
            onClick={onKeep}
          >
            {keep}
          </Button>
          <Button tone="danger" pending={pending} onClick={onConfirm}>
            {confirm}
          </Button>
        </div>
      }
    />
  )
}

export function useDangerAction(kind: Kind) {
  const locale = useStoryLocale()
  const [phase, setPhase] = useState<'idle' | 'confirm' | 'pending' | 'done'>(
    'idle',
  )
  const trigger = useRef<HTMLElement | null>(null)
  const safe = useRef<HTMLButtonElement>(null)
  const host = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (phase === 'confirm') safe.current?.focus()
  }, [phase])
  useEffect(() => {
    if (phase !== 'pending') return
    const timer = setTimeout(() => {
      if (host.current?.contains(document.activeElement))
        trigger.current?.focus()
      setPhase('done')
    }, 1200)
    return () => clearTimeout(timer)
  }, [phase])
  function request(origin: HTMLElement | null) {
    if (phase === 'pending') return
    trigger.current = origin
    if (phase === 'confirm') safe.current?.focus()
    setPhase('confirm')
  }
  function cancel() {
    setPhase('idle')
    trigger.current?.focus()
  }
  const feedback =
    phase === 'idle' ? null : phase === 'done' ? (
      <Alert role="status" title={messages[kind][locale][4]} />
    ) : (
      <div
        ref={host}
        style={{ maxWidth: 380 }}
        onKeyDown={event => {
          if (event.key === 'Escape' && phase === 'confirm') {
            event.stopPropagation()
            cancel()
          }
        }}
      >
        <Confirmation
          kind={kind}
          keepRef={safe}
          pending={phase === 'pending'}
          onKeep={cancel}
          onConfirm={() => setPhase('pending')}
        />
      </div>
    )
  return {
    request,
    feedback,
    reset: () => {
      if (phase !== 'pending') setPhase('idle')
    },
  }
}
