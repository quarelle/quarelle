/**
 * Кнопки тулбара «Отменить» и «Повторить» (ADR 0222, §11, UD16): подсказка называет запись,
 * без записи кнопка выключена; пока шаг идёт — индикатор ожидания. Кнопка «История» —
 * ленивый попап (ADR 0061).
 */
import type { ToolbarComponentProps } from '../../../../grid/engine/src/assembly/createSlots'
import { pluginStateKey } from '../../../../grid/engine/src/extensions/definePlugin'
import { useLazyPopover } from '../../../../grid/engine/src/actions/lazyOpening'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { availableShortcut } from '../../../../grid/engine/src/input/keyboardShortcut'
import { useSlice } from '../../../../grid/engine/src/state/reactivity'
import { ToolbarButton } from '../../../../grid/rendering/src/controls/ToolbarButton'
import { preloadable } from '../../../../runtime/react/src/preloadable'
import {
  EMPTY_SLICE,
  type EditHistorySlice,
  ID,
  nextLabel,
  step,
} from './history'
import { HistoryIcon, RedoIcon, UndoIcon } from './icons'
import { editHistoryLabels } from './labels'

const useHistorySlice = (table: unknown): EditHistorySlice =>
  (useSlice(table as never, pluginStateKey(ID) as never) as
    EditHistorySlice | undefined) ?? EMPTY_SLICE

function StepButton({
  table,
  direction,
}: ToolbarComponentProps & { direction: 'undo' | 'redo' }) {
  const labels = useLocalization()
  const own = editHistoryLabels(labels)
  const slice = useHistorySlice(table)
  const name = nextLabel(table, direction, labels)
  const pending = slice.running === direction
  const unavailable = !name && !pending
  const combo = direction === 'undo' ? 'Mod+Z' : 'Mod+Shift+Z'
  const shortcut = availableShortcut(table, labels, combo)
  const text = name
    ? direction === 'undo'
      ? own.undoEntry(name)
      : own.redoEntry(name)
    : direction === 'undo'
      ? own.undo
      : own.redo
  return (
    <ToolbarButton
      key={direction}
      label={text}
      tooltip={shortcut ? `${text} · ${shortcut.text}` : text}
      aria-keyshortcuts={shortcut?.aria}
      icon={direction === 'undo' ? <UndoIcon /> : <RedoIcon />}
      // Кнопка остаётся в группе фокуса, поэтому состав элементов тулбара неизменен.
      aria-disabled={unavailable || undefined}
      data-disabled={unavailable || undefined}
      tooltipWhenDisabled
      pending={pending}
      data-testid={`${direction}-button`}
      onClick={event => {
        if (unavailable) {
          event.preventDefault()
          return
        }
        void step(table, direction, 'pointer')
      }}
    />
  )
}

export const Undo = ({ table }: ToolbarComponentProps) => (
  <StepButton table={table} direction="undo" />
)
export const Redo = ({ table }: ToolbarComponentProps) => (
  <StepButton table={table} direction="redo" />
)
export const UndoRedoButtons = ({ table }: ToolbarComponentProps) => (
  <>
    <Undo table={table} />
    <Redo table={table} />
  </>
)

const HistoryPopover = preloadable(() =>
  import('./HistoryPopover').then(module => module.HistoryPopover),
)

export const HistoryButton = ({ table }: ToolbarComponentProps) => {
  const labels = useLocalization()
  const label = editHistoryLabels(labels).history
  const popover = useLazyPopover(
    table,
    HistoryPopover,
    all => editHistoryLabels(all).history,
    true,
    { plugin: ID },
  )
  const placeholder = (
    <ToolbarButton
      label={label}
      icon={<HistoryIcon />}
      aria-haspopup="dialog"
      data-testid="edit-history-button"
      {...popover.trigger}
    />
  )
  if (!popover.ready) return placeholder
  return (
    <HistoryPopover.Component
      fallback={placeholder}
      table={table}
      label={label}
      open={popover.open}
      onOpenChange={popover.onOpenChange}
    />
  )
}
