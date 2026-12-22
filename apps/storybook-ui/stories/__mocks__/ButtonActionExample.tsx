import { useDangerAction } from './ActionConfirmation'
import { useId, useState } from 'react'
import { Popover } from '@base-ui/react/popover'
import { Checkbox, Button, type ButtonProps, IconButton } from '@quarelle/ui'
import { PopupPanel } from '../../../../libs/ui/popup/src/panel/PopupPanel'
import { PopupSurface } from '../../../../libs/ui/popup/src/surface/PopupSurface'
import { ThemePortal } from '../../../../libs/ui/theme/src/portalContainer'
import { Download, Undo2 } from 'lucide-react'
import { useAsyncAction } from './asyncAction'
import { useStoryLocale } from '../../../../examples/storybook/shared/__mocks__/storyLocale'
import { UiCanvas } from '../../../../examples/storybook/shared/__mocks__/UiCanvas'
import { VariantGrid } from '../../../../examples/storybook/shared/__mocks__/VariantGrid'

type Variant = NonNullable<ButtonProps['variant']>

export const VARIANT_LABELS = {
  outline: 'Outline',
  ghost: 'Ghost',
  overlay: 'Overlay',
} satisfies Record<Variant, string>

function DangerAction({
  variant,
  iconOnly,
  request,
}: {
  request: (element: HTMLElement) => void
  variant: Variant
  iconOnly: boolean
}) {
  const ru = useStoryLocale() === 'ru'
  return iconOnly ? (
    <IconButton
      variant={variant}
      tone="danger"
      label={ru ? 'Сбросить правки' : 'Discard changes'}
      onClick={e => request(e.currentTarget)}
    >
      <Undo2 width={16} height={16} />
    </IconButton>
  ) : (
    <Button
      variant={variant}
      tone="danger"
      onClick={e => request(e.currentTarget)}
    >
      {ru ? 'Удалить строку' : 'Delete row'}
    </Button>
  )
}

export function DangerExamples({
  variants,
  iconOnly = false,
}: {
  variants: readonly Variant[]
  iconOnly?: boolean
}) {
  const deletion = useDangerAction(iconOnly ? 'edits' : 'row')
  return (
    <UiCanvas>
      <div style={{ display: 'grid', gap: 8, justifyItems: 'start' }}>
        <VariantGrid
          rows={variants.map(variant => ({
            label: VARIANT_LABELS[variant],
            cells: [
              <DangerAction
                request={deletion.request}
                variant={variant}
                iconOnly={iconOnly}
              />,
            ],
          }))}
        />
        {deletion.feedback}
      </div>
    </UiCanvas>
  )
}

export function ButtonActionExample({
  iconOnly = false,
  state,
}: {
  iconOnly?: boolean
  state: 'pending' | 'busy' | 'disabled'
}) {
  const ru = useStoryLocale() === 'ru'
  const action = useAsyncAction()
  const reasonId = useId()
  const [selected, setSelected] = useState(false)
  const labels = {
    pending: ru ? 'Выгрузить отчёт' : 'Export report',
    busy: ru ? 'Открыть панель выгрузки' : 'Open export panel',
    disabled: ru ? 'Выгрузить выбранные строки' : 'Export selected rows',
  }
  const label = labels[state]
  const disabled = state === 'disabled' && !selected
  if (state === 'busy')
    return <ExportPanel iconOnly={iconOnly} label={label} ru={ru} />
  const reason = ru ? 'Выберите хотя бы одну строку' : 'Select at least one row'
  const props = {
    ...action,
    disabled,
    tooltipWhenDisabled: disabled,
    tooltip: disabled ? reason : undefined,
    'aria-describedby': disabled ? reasonId : undefined,
  }
  return (
    <UiCanvas>
      {state === 'disabled' && (
        <Checkbox checked={selected} onCheckedChange={setSelected}>
          {ru ? 'Выбрать строку' : 'Select row'}
        </Checkbox>
      )}
      {iconOnly ? (
        <IconButton label={label} {...props}>
          <Download width={16} height={16} />
        </IconButton>
      ) : (
        <Button {...props}>{label}</Button>
      )}
      {disabled && (
        <span hidden id={reasonId}>
          {reason}
        </span>
      )}
    </UiCanvas>
  )
}

function ExportPanel({
  iconOnly,
  label,
  ru,
}: {
  iconOnly: boolean
  label: string
  ru: boolean
}) {
  const titleId = useId()
  const [started, setStarted] = useState(false)
  const action = useAsyncAction(5000)
  const status = action.pending
    ? ru
      ? 'Отчёт готовится…'
      : 'Preparing report…'
    : started
      ? ru
        ? 'Отчёт готов'
        : 'Report ready'
      : ru
        ? 'Выгрузка не запущена'
        : 'Export has not started'
  return (
    <UiCanvas>
      <Button
        disabled={action.pending}
        onClick={() => {
          setStarted(true)
          action.onClick()
        }}
      >
        {ru ? 'Начать выгрузку' : 'Start export'}
      </Button>
      <Popover.Root>
        <Popover.Trigger
          render={
            iconOnly ? (
              <IconButton aria-busy={action.pending} label={label}>
                <Download width={16} height={16} />
              </IconButton>
            ) : (
              <Button aria-busy={action.pending}>{label}</Button>
            )
          }
        />
        <ThemePortal primitive={Popover.Portal}>
          <PopupSurface
            positioner={<Popover.Positioner side="bottom" align="center" />}
            popup={<Popover.Popup aria-labelledby={titleId} />}
          >
            <PopupPanel
              titleId={titleId}
              title={ru ? 'Выгрузка' : 'Export'}
              style={{ width: 220 }}
            >
              <div role="status" style={{ padding: 12 }}>
                {status}
              </div>
            </PopupPanel>
          </PopupSurface>
        </ThemePortal>
      </Popover.Root>
    </UiCanvas>
  )
}
