/**
 * Панель фильтра даты (ADR 0047, §5): условие, пресеты, общий календарь (`shared/calendar`)
 * в поясе `timeZone` и на языке `dateLocale` таблицы, поле времени у `datetime`. Выбор дня, диапазона, пресета и
 * условия применяется сразу, ввод времени — через `debounceMs`. Модуль ленивый.
 */
import {
  useOptionalUiComponent,
  useUiComponent,
} from '../../../../grid/rendering/src/controls/components'
import { useEffect, useId, useRef, useState } from 'react'

import { RadioGroup } from '@base-ui/react/radio-group'

import { PopupPanel } from '../../../../ui/popup/src/panel/PopupPanel'
import { Radio } from '../../../../ui/radio/src/Radio'
import { PopupItem } from '../../../../ui/popup/src/items/PopupItem'
import { commonOptionsOf } from '../../../../grid/engine/src/assembly/commonFeature'
import { setColumnFilterByUser } from '../../../filtering/src/filtering'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { useDebouncedCallback } from '../../../../runtime/react/src/useDebouncedCallback'
import { Button as BuiltinButton } from '../../../../ui/button/src'
import { calendarLabels, timeFieldLabels } from '../../../calendar/src/labels'
import {
  extendDayRange,
  validDay,
} from '../../../../ui/calendar/src/calendarDates'
import {
  Clock,
  preloadCalendarView,
  useDateControls,
} from '../../../calendar/src/controls'
import { operatorLabel, PRESET_LABEL } from './describeFilter'
import type { FilterPanelProps } from './FilterPanel.types'
import { OperatorSelect } from './OperatorSelect'
import type {
  ColumnFilterValue,
  DateFilter,
  DateFilterOperator,
  DateFilterPreset,
} from '../../column-filtering-model/src/types'

import popupStyles from '../../../../ui/popup/src/surface/Popup.module.css'
import panelStyles from './FilterPanel.module.css'
import { FilterFailure } from './FilterFailure'
import { FilterApply } from './FilterApply'
import { initialFilterValue, useFilterDraft } from './filterDraft'
import { columnFilteringLabels } from './labels'

const OPERATORS: DateFilterOperator[] = [
  'on',
  'before',
  'after',
  'between',
  'preset',
  'empty',
  'notEmpty',
]

const PRESETS: DateFilterPreset[] = [
  'today',
  'yesterday',
  'last7Days',
  'last30Days',
  'thisMonth',
  'thisYear',
]

interface Draft {
  operator: DateFilterOperator
  /** Дни — `'YYYY-MM-DD'`, время — `'HH:mm'` или `''`. */
  day: string | null
  time: string
  from: string | null
  fromTime: string
  to: string | null
  toTime: string
  preset: DateFilterPreset | null
}

const EMPTY_DRAFT: Draft = {
  operator: 'on',
  day: null,
  time: '',
  from: null,
  fromTime: '',
  to: null,
  toTime: '',
  preset: null,
}

const splitValue = (value: string | null | undefined) => {
  if (!value) return { day: null, time: '' }
  const [day, time = ''] = value.split('T')
  return { day, time: time.slice(0, 5) }
}

const draftOf = (current: DateFilter | undefined): Draft => {
  if (!current) return EMPTY_DRAFT
  const draft = { ...EMPTY_DRAFT, operator: current.operator }
  if (current.operator === 'preset') return { ...draft, preset: current.value }
  if (current.operator === 'between') {
    const from = splitValue(current.value[0])
    const to = splitValue(current.value[1])
    return {
      ...draft,
      from: from.day,
      fromTime: from.time,
      to: to.day,
      toTime: to.time,
    }
  }
  if ('value' in current) {
    const { day, time } = splitValue(current.value)
    return { ...draft, day, time }
  }
  return draft
}

const withTime = (day: string, time: string, timed: boolean) =>
  timed && time ? `${day}T${time}` : day

const filterOf = (
  draft: Draft,
  timed: boolean,
): ColumnFilterValue | undefined => {
  switch (draft.operator) {
    case 'empty':
    case 'notEmpty':
      return { operator: draft.operator }
    case 'preset':
      return draft.preset
        ? { operator: 'preset', value: draft.preset }
        : undefined
    case 'on':
      return draft.day ? { operator: 'on', value: draft.day } : undefined
    case 'before':
    case 'after':
      return draft.day
        ? {
            operator: draft.operator,
            value: withTime(draft.day, draft.time, timed),
          }
        : undefined
    case 'between':
      return draft.from || draft.to
        ? {
            operator: 'between',
            value: [
              draft.from && withTime(draft.from, draft.fromTime, timed),
              draft.to && withTime(draft.to, draft.toTime, timed),
            ],
          }
        : undefined
  }
}

const needsCalendar = (operator: DateFilterOperator) =>
  operator === 'on' ||
  operator === 'before' ||
  operator === 'after' ||
  operator === 'between'

/** Смена условия переносит выбранный день: день ↔ диапазон из одного дня. */
const switchOperator = (
  draft: Draft,
  operator: DateFilterOperator,
): Partial<Draft> => {
  if (operator === 'between' && draft.operator !== 'between' && draft.day) {
    return { operator, from: draft.day, to: draft.day }
  }
  if (draft.operator === 'between' && needsCalendar(operator) && draft.from) {
    return { operator, day: draft.from }
  }
  return { operator }
}

export function preloadCalendar(
  table: unknown,
  column: FilterPanelProps['column'],
) {
  const current = initialFilterValue(
    table,
    column.id,
    column.getFilterValue(),
  ) as DateFilter | undefined
  if (needsCalendar(current?.operator ?? EMPTY_DRAFT.operator))
    return preloadCalendarView()
  return undefined
}

export const DateFilterPanel = ({
  table,
  column,
  debounceMs,
  type,
}: FilterPanelProps & { type: 'date' | 'datetime' }) => {
  const Button = useUiComponent('Button', BuiltinButton)
  const labels = useLocalization()
  const presetsId = useId()
  const dayRef = useRef<HTMLElement>(null)
  const operatorRef = useRef<{ focus(): void }>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const {
    timeZone,
    locale: region,
    dateLocale: locale = region ?? 'en-US',
  } = commonOptionsOf(table)
  const timed = type === 'datetime'
  const filterDraft = useFilterDraft({
    table,
    columnId: column.id,
    current: column.getFilterValue(),
    draftOf: current => draftOf(current as DateFilter | undefined),
    filterOf: next => filterOf(next, timed) as ColumnFilterValue | undefined,
  })
  const { draft, setDraft, server } = filterDraft

  const apply = useDebouncedCallback((next: Draft) => {
    setColumnFilterByUser(table, column.id, filterOf(next, timed))
  }, debounceMs)

  const update = (patch: Partial<Draft>, immediate = true) => {
    const next = { ...draft, ...patch }
    setDraft(next)
    // На сервере условие уходит кнопкой «Применить» (ADR 0154).
    if (server) return
    apply.schedule(next)
    if (immediate) apply.flush()
  }

  const reset = () => {
    apply.cancel()
    setColumnFilterByUser(table, column.id, undefined)
    setDraft(EMPTY_DRAFT)
    filterDraft.forget()
  }

  const showCalendar = needsCalendar(draft.operator)
  const calendarControl = useOptionalUiComponent('Calendar')
  const timeControl = useOptionalUiComponent('TimeField')
  const {
    Calendar,
    calendarProps: viewProps,
    ready: calendarReady,
  } = useDateControls(
    calendarControl,
    timeControl,
    'filter-calendar',
    showCalendar,
  )
  const [initialCalendar] = useState(showCalendar)
  const opening = initialCalendar && showCalendar && !calendarReady
  // Модуль ленивый: к открытию поповера панели ещё нет, фокус ставится после загрузки.
  useEffect(() => {
    const root = rootRef.current
    if (!root || opening || root.contains(document.activeElement)) return
    const target = dayRef.current ?? operatorRef.current
    target?.focus()
  }, [opening])

  const calendarProps = {
    initialFocusRef: dayRef,
    labels: calendarLabels(labels),
    timeZone,
    locale,
    ...viewProps,
  }

  const timeField = (
    key: 'time' | 'fromTime' | 'toTime',
    label: string,
    testId: string,
  ) => (
    <Clock
      control={timeControl}
      label={label}
      labels={timeFieldLabels(labels)}
      locale={locale}
      value={draft[key]}
      onValueChange={value => update({ [key]: value }, false)}
      onEnter={value => {
        if (server) filterDraft.commitDraft({ ...draft, [key]: value })
      }}
      testId={testId}
    />
  )

  if (opening)
    return (
      <div
        className={popupStyles.fieldStack}
        aria-busy="true"
        data-testid="filter-date-loading"
      />
    )

  return (
    <PopupPanel
      ref={rootRef}
      data-testid="filter-panel"
      data-filter-type={type}
      footer={
        <>
          <FilterFailure table={table} columnId={column.id} />
          {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
          <Button variant="ghost" onClick={reset} data-testid="filter-reset">
            {columnFilteringLabels(labels).filterReset}
          </Button>
          {server && <FilterApply {...filterDraft} />}
        </>
      }
    >
      <div className={popupStyles.fieldStack}>
        <OperatorSelect
          triggerRef={operatorRef}
          value={draft.operator}
          operators={OPERATORS}
          labelOf={operator => operatorLabel(operator, labels)}
          onChange={operator => update(switchOperator(draft, operator))}
        />
        {draft.operator === 'preset' && (
          <>
            <span id={presetsId} hidden>
              {columnFilteringLabels(labels).filterPreset}
            </span>
            <RadioGroup
              value={draft.preset ?? ''}
              onValueChange={value =>
                update({ preset: value as DateFilterPreset })
              }
              aria-labelledby={presetsId}
              className={panelStyles.options}
              data-testid="filter-presets"
            >
              {PRESETS.map(preset => (
                <PopupItem key={preset} render={<label />}>
                  <Radio value={preset} data-value={preset} />
                  <span>
                    {
                      columnFilteringLabels(labels)[
                        PRESET_LABEL[preset]
                      ] as string
                    }
                  </span>
                </PopupItem>
              ))}
            </RadioGroup>
          </>
        )}
        {draft.operator === 'between' ? (
          <Calendar
            {...calendarProps}
            mode="range"
            from={draft.from}
            to={draft.to}
            onDay={day => {
              if (validDay(day))
                update(extendDayRange(draft.from, draft.to, day))
            }}
          />
        ) : (
          showCalendar && (
            <Calendar
              {...calendarProps}
              mode="single"
              required={false}
              day={draft.day}
              onDay={day => {
                if (day === null || validDay(day)) update({ day })
              }}
            />
          )
        )}
        {timed &&
          (draft.operator === 'before' || draft.operator === 'after') &&
          timeField(
            'time',
            columnFilteringLabels(labels).filterTime,
            'filter-time',
          )}
        {timed && draft.operator === 'between' && (
          <div className={panelStyles.range}>
            {timeField(
              'fromTime',
              columnFilteringLabels(labels).filterTimeFrom,
              'filter-time-from',
            )}
            {timeField(
              'toTime',
              columnFilteringLabels(labels).filterTimeTo,
              'filter-time-to',
            )}
          </div>
        )}
      </div>
    </PopupPanel>
  )
}
