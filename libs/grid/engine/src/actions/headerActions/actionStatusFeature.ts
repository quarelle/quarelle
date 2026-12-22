/**
 * Состояние долгих действий меню (ADR 0078): срез `actionStatus` — ожидание и отказ
 * `onSelect` по ключу «цель + действие». Живёт в TanStack Store, а не в кебабе: строка
 * уходит из окна виртуализации, а ожидание остаётся.
 */
import {
  assignTableAPIs,
  functionalUpdate,
  makeStateUpdater,
} from '@tanstack/react-table'

import type {
  RowData,
  TableFeature,
  TableFeatures,
  Updater,
} from '../../../../types/src'
import type { FlashTarget } from '../../highlights/highlightFeature'
import { cancelPending, type CancelPendingFilter } from '../cancellation'
import { reportAction } from '../../diagnostics/debugActions'
import {
  type ActionStatus,
  EMPTY_ACTION_STATUS,
  type StatusTable,
} from './actionStatusSlice'
import { runCellAction, type RunCellActionOptions } from './cellActions'

interface ActionStatusStateSlice {
  actionStatus: ActionStatus
}
interface ActionStatusOptions {
  onActionStatusChange?: (updater: Updater<ActionStatus>) => void
}
interface ActionStatusTableAPI {
  setActionStatus: (updater: Updater<ActionStatus>) => void
  /**
   * Отменить ждущие операции — все или по виду и id (ADR 0153, §7); итог тихий, как у
   * отмены человеком.
   */
  cancelPending: (filter?: CancelPendingFilter) => void
  /**
   * Runs an action on one or more targets. Pass the signal to the request.
   * Cancellation rejects with AbortError and leaves previous failures intact.
   */
  runCellAction: <T>(
    target: FlashTarget | readonly FlashTarget[],
    run: (context: { signal: AbortSignal }) => Promise<T> | T,
    options?: RunCellActionOptions,
  ) => Promise<T>
}

/* eslint-disable @typescript-eslint/no-unused-vars -- generics карт обязаны
   повторять сигнатуры v9, иначе declaration merging не склеится */
declare module '@tanstack/react-table' {
  interface Plugins {
    actionStatusFeature: TableFeature
  }
  interface TableState_FeatureMap {
    actionStatusFeature: ActionStatusStateSlice
  }
  interface TableOptions_FeatureMap<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
  > {
    actionStatusFeature: ActionStatusOptions
  }
  interface Table_FeatureMap<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
  > {
    actionStatusFeature: ActionStatusTableAPI
  }
}
/* eslint-enable @typescript-eslint/no-unused-vars */

export const actionStatusFeature: TableFeature = {
  getInitialState: state => ({ actionStatus: EMPTY_ACTION_STATUS, ...state }),
  getDefaultTableOptions: table => ({
    onActionStatusChange: makeStateUpdater('actionStatus', table),
  }),
  constructTableAPIs: table => {
    assignTableAPIs('actionStatusFeature', table, {
      table_setActionStatus: {
        fn: (updater: Updater<ActionStatus>) => {
          const opts = table.options as ActionStatusOptions
          if (opts.onActionStatusChange) {
            opts.onActionStatusChange(updater)
            return
          }
          const atom = (table as unknown as StatusTable).atoms.actionStatus
          atom?.set(functionalUpdate(updater, atom.get()))
        },
      },
      table_runCellAction: {
        fn: <T>(
          target: FlashTarget | readonly FlashTarget[],
          run: (context: { signal: AbortSignal }) => Promise<T> | T,
          options?: RunCellActionOptions,
        ) => runCellAction(table, target, run, options),
      },
      table_cancelPending: {
        fn: (filter?: CancelPendingFilter) => {
          reportAction(table, {
            plugin: 'core',
            action: 'cancelPending',
            detail: filter,
            source: 'api',
          })
          cancelPending(table, filter, 'api')
        },
      },
    })
  },
}
