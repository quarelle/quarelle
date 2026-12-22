import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Popover } from '@base-ui/react/popover'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Check, Copy, FileMinus2, TextSearch, X } from 'lucide-react'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { DataGrid, useCreateTable } from '@quarelle/core'
import { serverRowModel } from '@quarelle/plugins'
import { LAZY_PENDING_DELAY_MS } from '../../../libs/grid/engine/src/actions/lazyOpening'
import { Button, Skeleton, Stub, IconButton } from '@quarelle/ui'
import { LoadErrorBlock } from '../../../libs/grid/rendering/src/controls/LoadMoreError/LoadMoreError'
import { PopupPanel } from '../../../libs/ui/popup/src/panel/PopupPanel'
import { PopupSurface } from '../../../libs/ui/popup/src/surface/PopupSurface'
import { usePopupScroller } from '../../../libs/ui/popup/src/scroll/useScrollFade'
import styles from './TextPreview.dev.module.css'
import { ThemePortal } from '../../../libs/ui/theme/src/portalContainer'
import { useStoryText } from '../../../examples/storybook/shared/__mocks__/storyLocale'

export default {
  title: 'Quarelle/Common/Text preview',
  id: 'tessera-common-text-preview',
  tags: ['!test', '!autodocs'],
  parameters: {
    controls: { disable: true },
    chromatic: { disableSnapshot: true },
  },
} satisfies Meta

const showFullText = { ru: 'Показать полностью', en: 'Show full text' }
const instructions = [
  {
    ru: 'Получатель — Bartholomew Montgomery-Fitzgerald',
    en: 'Recipient — Bartholomew Montgomery-Fitzgerald',
  },
  {
    ru: 'Позвоните за 30 минут до приезда.\n\nВход со двора, подъезд 3. Если ворота закрыты, оставьте посылку у администратора и пришлите номер квитанции.',
    en: 'Call 30 minutes before arrival.\n\nUse the courtyard entrance, door 3. If the gate is locked, leave the parcel at reception and send the receipt number.',
  },
  {
    ru: 'Доставка на выставку.\n\nПропуск на въезд оформлен на водителя. Покажите его на северном въезде и следуйте к разгрузочной площадке павильона B.\n\nСначала выгрузите коробки с печатными материалами. Передайте их координатору у стойки регистрации. Стенды и светильники отвезите в зал на втором этаже. Для крупного груза используйте лифт справа от лестницы.\n\nПеред отъездом сверьте количество мест с накладной, получите подпись координатора и отправьте фотографию документа диспетчеру.\n\nНомер пропуска\nEXPO-2026-NORTH-GATE-PAVILION-B-00004821759',
    en: 'Exhibition delivery.\n\nA vehicle pass has been issued to the driver. Show it at the north gate and follow the signs to the loading bay at Pavilion B.\n\nUnload the printed materials first. Hand them to the coordinator at the registration desk. Take the stands and lights to the upstairs hall. Use the freight lift to the right of the stairs for bulky items.\n\nBefore leaving, check the package count against the delivery note, collect the coordinator’s signature and send a photo of the document to dispatch.\n\nPass number\nEXPO-2026-NORTH-GATE-PAVILION-B-00004821759',
  },
]

function manifest(locale: 'ru' | 'en') {
  const heading = {
    ru: 'Маршрутный лист · 50 000 символов',
    en: 'Route sheet · 50,000 characters',
  }
  const stop = { ru: 'Остановка', en: 'Stop' }
  const end = { ru: 'Конец маршрута', en: 'End of route' }
  const body = Array.from(
    { length: 180 },
    (_, i) =>
      `${stop[locale]} ${i + 1} · № ${48218 + i}\n${instructions[1 + (i % 2)]![locale]}`,
  ).join('\n\n')
  const suffix = '\n\n' + end[locale]
  return (
    `${heading[locale]}\n\n${body}`.slice(0, 50_000 - suffix.length) + suffix
  )
}

const notes = [...instructions, { ru: manifest('ru'), en: manifest('en') }]
const serverNotes = [
  ...notes,
  {
    ru: 'Код доступа к запасному входу уточните у диспетчера.',
    en: 'Ask dispatch for the access code to the side entrance.',
  },
]
const emptyLabel = { ru: 'Нет текста для просмотра', en: 'No text to display' }

function PreviewPanel({
  text,
  title,
  retry,
  reason,
}: {
  text?: string
  title: string
  retry?: () => void
  reason?: string
}) {
  const t = useStoryText()
  const id = useId()
  const scroller = usePopupScroller()
  const [result, setResult] = useState<'idle' | 'pending' | 'done' | 'error'>(
    'idle',
  )
  const [copied, setCopied] = useState(false)
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (result !== 'pending') return
    const timer = setTimeout(() => setSlow(true), LAZY_PENDING_DELAY_MS)
    return () => clearTimeout(timer)
  }, [result])
  useEffect(() => {
    if (result !== 'done') return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [result])
  const copy = async () => {
    if (result === 'pending' || !text) return
    setResult('pending')
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setResult('done')
    } catch {
      setCopied(false)
      setResult('error')
    } finally {
      setSlow(false)
    }
  }
  return (
    <PopupSurface
      positioner={<Popover.Positioner side="bottom" align="end" />}
      popup={<Popover.Popup aria-labelledby={id} style={{ width: 350 }} />}
    >
      <PopupPanel
        titleId={id}
        title={
          <span
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {title}
            <IconButton
              shape="square"
              size="compact"
              label={t({ ru: 'Закрыть', en: 'Close' })}
              render={<Popover.Close />}
            >
              <X size={16} />
            </IconButton>
          </span>
        }
        footer={
          text ? (
            <Button variant="ghost" pending={slow} onClick={copy}>
              <span
                className={styles.feedback}
                aria-live="polite"
                aria-atomic="true"
              >
                <span aria-hidden={copied}>
                  <Copy size={16} />
                  {t({ ru: 'Копировать текст', en: 'Copy text' })}
                </span>
                <span aria-hidden={!copied}>
                  <Check size={16} />
                  {t({ ru: 'Скопировано', en: 'Copied' })}
                </span>
              </span>
            </Button>
          ) : undefined
        }
      >
        {text ? (
          <div
            {...scroller}
            data-popup-text=""
            tabIndex={0}
            style={{
              padding: '0 var(--qrl-comp-popup-item-padding-x)',
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              userSelect: 'text',
              WebkitUserSelect: 'text',
              maxHeight: '32dvh',
              lineHeight: 1.5,
            }}
          >
            {text}
          </div>
        ) : retry ? (
          <div className={styles.failure} role="alert">
            <LoadErrorBlock
              title={t({
                ru: 'Не удалось загрузить текст',
                en: 'Could not load text',
              })}
              reason={reason}
              retryLabel={t({ ru: 'Повторить', en: 'Retry' })}
              retryProps={{ variant: 'ghost' }}
              onRetry={retry}
              testId="preview-retry"
            />
          </div>
        ) : text === undefined ? (
          <div
            className={styles.loading}
            role="status"
            aria-busy="true"
            aria-label={t({ ru: 'Загрузка текста', en: 'Loading text' })}
          >
            {['96%', '88%', '54%', '93%', '67%'].map(width => (
              <Skeleton key={width} width={width} height="0.7em" />
            ))}
          </div>
        ) : (
          <div className={styles.empty} role="status">
            <FileMinus2 size={18} aria-hidden="true" />
            <Stub
              size="compact"
              className={styles.message}
              title={t(emptyLabel)}
            />
          </div>
        )}
        {result === 'error' && (
          <p
            role="alert"
            style={{
              color: 'var(--qrl-comp-error-text-color)',
              padding: '0 var(--qrl-comp-popup-item-padding-x)',
            }}
          >
            {t({
              ru: 'Не удалось скопировать. Выделите текст и скопируйте вручную.',
              en: 'Copy failed. Select the text and copy it manually.',
            })}
          </p>
        )}
      </PopupPanel>
    </PopupSurface>
  )
}

type LoadText = (signal: AbortSignal) => Promise<string>

function Note({
  text,
  title,
  load,
}: {
  text: string
  title: string
  load?: LoadText
}) {
  const t = useStoryText()
  const request = useRef<AbortController | null>(null)
  const [full, setFull] = useState<string>()
  const [reason, setReason] = useState<string>()
  useEffect(() => () => request.current?.abort(), [])
  const open = async (next: boolean) => {
    request.current?.abort()
    if (!next || !load) return
    const { signal } = (request.current = new AbortController())
    setFull(undefined)
    setReason(undefined)
    try {
      const value = await load(signal)
      if (!signal.aborted) setFull(value.trim() ? value : '')
    } catch (error) {
      if (!signal.aborted)
        setReason(error instanceof Error ? error.message : String(error))
    }
  }
  return (
    <span
      style={{ display: 'flex', alignItems: 'center', gap: 4, minWidth: 0 }}
    >
      <span
        style={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </span>
      <Popover.Root modal={false} onOpenChange={open}>
        <IconButton label={t(showFullText)} render={<Popover.Trigger />}>
          <TextSearch size={16} />
        </IconButton>
        <ThemePortal primitive={Popover.Portal}>
          <PreviewPanel
            text={load ? full : text}
            title={title}
            reason={reason}
            retry={reason !== undefined ? () => void open(true) : undefined}
          />
        </ThemePortal>
      </Popover.Root>
    </span>
  )
}

const requestLabel = { ru: 'Запросов полного текста', en: 'Full text requests' }
const emptyRows: never[] = []

function ReviewTable({ server = false }: { server?: boolean }) {
  const t = useStoryText()
  const [requests, setRequests] = useState(0)
  const data = useMemo(() => {
    let rejectOnce = true
    return (server ? serverNotes : notes).map((note, index) => ({
      order: String(48215 + index),
      note: server && index > 0 ? t(note).slice(0, 40) + '…' : t(note),
      load:
        server && index > 0
          ? (signal: AbortSignal) => {
              setRequests(count => count + 1)
              return new Promise<string>((resolve, reject) => {
                const timer = setTimeout(() => {
                  if (index === 2 && rejectOnce) {
                    rejectOnce = false
                    reject(
                      new Error(
                        t({
                          ru: 'Сервер не ответил вовремя.',
                          en: 'The server took too long to respond.',
                        }),
                      ),
                    )
                  } else resolve(index === 4 ? '' : t(note))
                }, 900)
                signal.addEventListener(
                  'abort',
                  () => {
                    clearTimeout(timer)
                    reject(signal.reason)
                  },
                  { once: true },
                )
              })
            }
          : undefined,
    }))
  }, [t, server])
  const columns = useMemo(() => {
    const title = t({ ru: 'Инструкции курьеру', en: 'Delivery instructions' })
    return [
      {
        accessorKey: 'order',
        header: t({ ru: 'Заказ', en: 'Order' }),
        size: 86,
      },
      {
        accessorKey: 'note',
        header: title,
        size: 230,
        cell: ({ row }: { row: { original: (typeof data)[number] } }) => (
          <Note
            text={row.original.note}
            title={title}
            load={row.original.load}
          />
        ),
      },
    ]
  }, [t])
  const table = useCreateTable({
    columns,
    data: server ? emptyRows : data,
    rowCount: server ? data.length : undefined,
    plugins: server
      ? [
          serverRowModel({
            getRows: ({ start, end }) => ({ rows: data.slice(start, end) }),
          }),
        ]
      : [],
    getRowId: row => row.order,
    enableOverflowTooltip: false,
  })
  return (
    <div style={{ maxWidth: 320, margin: '32px auto' }}>
      {server && (
        <p>
          {t(requestLabel)}{' '}
          <output aria-label={t(requestLabel)}>{requests}</output>
        </p>
      )}
      <DataGrid table={table} height={server ? 304 : 254} />
    </div>
  )
}

/** SSRM: первая строка получена целиком, в третьей первый запрос отклонён, пятая опустела. */
export const TextPreviewServerPrototype: StoryObj = {
  name: 'Server text',
  render: () => <ReviewTable server />,
  play: async ({ canvasElement, globals }) => {
    const canvas = within(canvasElement)
    const body = within(canvasElement.ownerDocument.body)
    const buttons = await canvas.findAllByRole('button', {
      name: globals.locale === 'ru' ? showFullText.ru : showFullText.en,
    })
    await userEvent.click(buttons[0]!)
    await expect(await body.findByRole('dialog')).toHaveTextContent(
      'Bartholomew',
    )
    const counter = canvas.getByRole('status', {
      name: globals.locale === 'ru' ? requestLabel.ru : requestLabel.en,
    })
    await expect(counter).toHaveTextContent('0')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
    await userEvent.click(buttons[1]!)
    const panel = await body.findByRole('dialog')
    await expect(await within(panel).findByRole('status')).toHaveAttribute(
      'aria-busy',
      'true',
    )
    await waitFor(
      () =>
        expect(
          panel.querySelector('[data-popup-text]')?.textContent?.length,
        ).toBeGreaterThan(100),
      { timeout: 3000 },
    )
    await expect(counter).toHaveTextContent('1')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
    await userEvent.click(buttons[4]!)
    const empty = within(await body.findByRole('dialog'))
    await empty.findByText(
      globals.locale === 'ru' ? emptyLabel.ru : emptyLabel.en,
      {},
      { timeout: 3000 },
    )
    await expect(empty.getAllByRole('button')).toHaveLength(1)
    await expect(empty.queryByRole('alert')).toBeNull()
  },
}

/** ADR 0248. Последняя ячейка открывает маршрутный лист для проверки прокрутки. */
export const TextPreviewPrototype: StoryObj = {
  name: 'Popover prototype',
  render: () => <ReviewTable />,
  play: async ({ canvasElement, globals }) => {
    const body = within(canvasElement.ownerDocument.body)
    const buttons = await within(canvasElement).findAllByRole('button', {
      name: globals.locale === 'ru' ? showFullText.ru : showFullText.en,
    })
    await userEvent.click(buttons[0]!)
    const dialog = await body.findByRole('dialog')
    await expect(dialog).toHaveTextContent('Bartholomew Montgomery-Fitzgerald')
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(body.queryByRole('dialog')).toBeNull())
    await userEvent.click(buttons[3]!)
    const panel = await body.findByRole('dialog')
    await expect(
      panel.querySelector('[data-popup-text]')?.textContent,
    ).toHaveLength(50_000)
  },
}
