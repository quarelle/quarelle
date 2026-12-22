/**
 * Поле быстрого поиска в тулбаре (ADR 0045, §6): ввод применяется через
 * `debounceMs`, кнопка очистки сбрасывает поиск сразу. Внешняя смена среза
 * `globalFilter` (сброс фильтров, контролируемое состояние) переносится в поле.
 * Иконка «и» с тултипом и описание поля называют колонки поиска; без них поле
 * недоступно (ADR 0053), а пока колонки не пришли с сервера — скелет (ADR 0122, TF2).
 */
import { useEffect, useRef } from 'react'

import { useToolbarBindings } from '../../../../grid/engine/src/panels/panelContext'
import { Toolbar } from '@base-ui/react/toolbar'

import type { ToolbarComponentProps } from '../../../../grid/engine/src/assembly/createSlots'
import {
  cancelPending,
  cancelSourceOf,
} from '../../../../grid/engine/src/actions/cancellation'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { useQuickSearchController } from './useQuickSearchController'
import { ToolbarSkeleton } from '../../../../grid/rendering/src/controls/ToolbarButton'
import {
  SearchField as KitSearchField,
  useSearchHint,
} from '../../../../ui/field/src/search/SearchField'
import { useIcons } from '../../../../grid/rendering/src/icons'

import styles from './SearchField.module.css'
import { quickSearchLabels } from './labels'
import { optionsLabels } from '../../../options/src/labels'

export const SearchField = ({ table }: ToolbarComponentProps) => {
  const inToolbar = useToolbarBindings()
  const labels = useLocalization()
  const { info: InfoIcon } = useIcons()
  const { state, commands, availability } = useQuickSearchController(table)
  const { draft: text, columns } = state
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!availability.input) return
    return table.navigation.register('quickSearch', {
      canOpen: () => !!inputRef.current && !inputRef.current.disabled,
      async open() {
        const field = inputRef.current
        if (!field || field.disabled) return 'unavailable'
        field.focus()
        return 'opened'
      },
    })
  }, [table.navigation, availability.input])

  const hint =
    columns.length > 0
      ? quickSearchLabels(labels).searchColumnsHint(columns)
      : quickSearchLabels(labels).searchNoColumns

  const hintProps = useSearchHint({
    label: hint,
    icon: <InfoIcon width={14} height={14} />,
    render: inToolbar ? <Toolbar.Button /> : undefined,
    'data-testid': 'quick-search-hint',
  })
  if (state.loading) {
    return <ToolbarSkeleton kind="field" data-testid="quick-search-skeleton" />
  }

  return (
    <KitSearchField
      gridField
      className={styles.field}
      showIcon
      {...hintProps}
      clear={{
        label: optionsLabels(labels).clearSearch,
        onClick: commands.clear,
        render: inToolbar ? <Toolbar.Button /> : undefined,
        'data-testid': 'quick-search-clear',
      }}
      inputRef={inputRef}
      render={inToolbar ? <Toolbar.Input /> : undefined}
      type="search"
      aria-label={quickSearchLabels(labels).search}
      placeholder={quickSearchLabels(labels).search}
      disabled={!availability.input}
      value={text}
      onChange={event => commands.input(event.target.value)}
      // Escape отменяет ждущее серверное действие (ADR 0153, §5) вместо очистки поля:
      // срез поиска вернётся к прежнему запросу, а с ним и поле.
      onKeyDown={event => {
        if (event.key !== 'Escape') return
        if (
          cancelPending(table, { kind: 'server' }, cancelSourceOf(event)) > 0
        ) {
          commands.discardDraft()
          event.preventDefault()
        }
      }}
      data-testid="quick-search"
    />
  )
}
