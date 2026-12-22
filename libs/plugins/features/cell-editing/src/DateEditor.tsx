/**
 * Редактор даты (ADR 0175, ED6): поповер с общим календарём в поясе и на языке таблицы, у
 * даты со временем — поле времени. Выбор дня у даты без времени сохраняет сразу; Enter в
 * поле времени и уход из поповера сохраняют, Escape отменяет, «Очистить значение» сохраняет
 * пустое значение; фокус возвращается в ячейку.
 * Модуль ленивый — грузится при первой правке даты (ED7).
 */
import { useRef, useState } from 'react'

import { useOptionalUiComponent } from '../../../../grid/rendering/src/controls/components'
import { commonOptionsOf } from '../../../../grid/engine/src/assembly/commonFeature'
import { dateTypeInstant } from '../../../../grid/engine/src/values/dataTypeFormat'
import { useLocalization } from '../../../../grid/engine/src/localization'
import {
  cellToWallValue,
  WALL_TIME,
  instantOf,
} from '../../../value-format/src/wallTime'
import { calendarLabels, timeFieldLabels } from '../../../calendar/src/labels'
import { validDay } from '../../../../ui/calendar/src/calendarDates'
import { Clock, useDateControls } from '../../../calendar/src/controls'
import styles from './CellEditInput.module.css'
import { ClearValue, EditPopover } from './EditPopover'
import type { CellEditorProps } from './types'
import { cellEditingLabels } from './labels'

export interface Wall {
  /** `'YYYY-MM-DD'` или `null` — пусто. */
  day: string | null
  /** `'HH:mm'`. */
  time: string
}

/** Значение ячейки → день и время на часах пояса таблицы. */
const wallOf = (props: CellEditorProps, timeZone: string | undefined): Wall => {
  const type = props.cell.column.getDataType()
  const ms = dateTypeInstant(type, props.value)
  const wall =
    typeof props.value === 'string' && !type?.definition.parseDate
      ? cellToWallValue(props.value, timeZone)
      : ms === undefined
        ? null
        : // `dateString` показывается сутками по UTC — так же и читается.
          cellToWallValue(ms, type?.base === 'dateString' ? 'UTC' : timeZone)
  if (!wall) return { day: null, time: '' }
  const iso = new Date(wall.ms).toISOString()
  return { day: iso.slice(0, 10), time: wall.dateOnly ? '' : iso.slice(11, 16) }
}

/**
 * Значение в типе колонки: `dateString` — день, `dateTimeString` — стенное время, если оно
 * было без смещения, иначе ISO-момент; `date` и `dateTime` — `Date`.
 */
export const dateValueOf = (
  base: string,
  wall: Wall,
  original: unknown,
  timeZone: string | undefined,
  formatDate?: (date: Date) => unknown,
): unknown => {
  if (!wall.day) return null
  if (!formatDate && (base === 'dateTime' || base === 'dateTimeString')) {
    const prior = cellToWallValue(original, timeZone)
    if (
      prior &&
      !prior.dateOnly &&
      new Date(prior.ms).toISOString().slice(0, 16) ===
        wall.day + 'T' + (wall.time || '00:00')
    )
      return original
  }
  // Свой формат: `dateString` — полночь дня по UTC, остальные — момент в поясе таблицы.
  if (formatDate)
    return formatDate(
      base === 'dateString'
        ? new Date(`${wall.day}T00:00:00Z`)
        : instantOf(
            wall.day,
            base === 'date' ? '' : wall.time,
            timeZone,
            original,
          ),
    )
  switch (base) {
    case 'dateString':
      return wall.day
    case 'dateTimeString':
      return typeof original === 'string' && WALL_TIME.test(original.trim())
        ? `${wall.day}T${wall.time || '00:00'}`
        : instantOf(wall.day, wall.time, timeZone, original).toISOString()
    default:
      return instantOf(wall.day, wall.time, timeZone, original)
  }
}

export const DateEditor = (props: CellEditorProps) => {
  const { cell, label, commit, cancel, setDraft, text } = props
  const labels = useLocalization()
  const {
    timeZone,
    locale,
    dateLocale = locale ?? 'en-US',
  } = commonOptionsOf(cell.table)
  const type = cell.column.getDataType()
  const base = type?.base ?? 'date'
  const formatDate = type?.definition.formatDate
  const timed = base === 'dateTime' || base === 'dateTimeString'
  const [wall, setWall] = useState(() => wallOf(props, timeZone))
  const original = cell.getValue()
  const dayRef = useRef<HTMLElement>(null)
  const calendarControl = useOptionalUiComponent('Calendar')
  const timeControl = useOptionalUiComponent('TimeField')
  const { Calendar, calendarProps, nested, ready } = useDateControls(
    calendarControl,
    timeControl,
    'edit-calendar',
    true,
    timed,
  )
  if (!ready) return <span className={styles.pending}>{text}</span>

  const save = (next = wall) =>
    commit(dateValueOf(base, next, original, timeZone, formatDate))
  const change = (next: Wall) => {
    setWall(next)
    setDraft(dateValueOf(base, next, original, timeZone, formatDate))
  }

  return (
    <EditPopover
      nested={nested}
      text={text}
      label={label}
      testId="edit-date"
      initialFocus={() => dayRef.current ?? true}
      onCancel={cancel}
      onLeave={() => save()}
    >
      <Calendar
        initialFocusRef={dayRef}
        labels={calendarLabels(labels)}
        mode="single"
        required
        day={wall.day}
        timeZone={timeZone}
        locale={dateLocale}
        {...calendarProps}
        onDay={day => {
          if (!day || !validDay(day)) return
          const next = { ...wall, day }
          if (timed) change(next)
          else save(next)
        }}
      />
      {timed && (
        <Clock
          control={timeControl}
          label={cellEditingLabels(labels).time}
          labels={timeFieldLabels(labels)}
          locale={dateLocale}
          value={wall.time}
          testId="edit-time"
          onValueChange={time => change({ ...wall, time })}
          onEnter={time => save({ ...wall, time })}
        />
      )}
      <ClearValue onClear={() => commit(null)} />
    </EditPopover>
  )
}
