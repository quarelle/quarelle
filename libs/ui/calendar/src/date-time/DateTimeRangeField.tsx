import { uiText } from '../../../locale/src/UiLocaleProvider'
import * as copy from '../../../locale/src/messages'
import '../../../theme/src/theme.css'
import {
  renderRangeField,
  type RangeClockSlot,
  type DateTimeRangeFieldProps,
} from '../date/DateRangeField'
import { TimeField, TimeSegments, minuteStep } from '../time/TimeField'

/** Enter a local date and time for each end of an interval. */
export function DateTimeRangeField(props: DateTimeRangeFieldProps) {
  return renderRangeField(props, RangeClock)
}

const RangeClock: RangeClockSlot = ({
  picker,
  position,
  props,
  ui,
  count,
  draft,
  commit,
  onEnter,
  label,
  day,
  range,
  waiting,
}) => {
  const { locale, messages, typedRef, focus } = ui
  const {
    isDateDisabled,
    isTimeDisabled,
    disabled,
    readOnly,
    pending,
    loading,
  } = props
  const step = minuteStep(props.step)
  const start = position === 'from'
  if (!picker)
    return (
      <TimeSegments
        typedRef={typedRef}
        locale={locale}
        step={step}
        draft={draft}
        commit={commit}
        disabled={disabled}
        readOnly={readOnly || pending}
        onEnter={onEnter}
        onPrevious={() => focus((start ? 0 : count) + 2)}
        onNext={start ? () => focus(count) : undefined}
      />
    )
  const blocked = !!(loading || waiting || (day && isDateDisabled?.(day)))
  const chooseTime = start
    ? (messages.chooseStartTime ??
      uiText(copy.chooseStartTime, ui.names.russian))
    : (messages.chooseEndTime ?? uiText(copy.chooseEndTime, ui.names.russian))
  return (
    <TimeField
      label={label}
      labels={{ chooseTime }}
      locale={locale}
      step={step}
      disabled={blocked}
      embedded={{
        typedRef,
        draft,
        commit,
        onEnter,
        unavailable:
          day && !blocked && isTimeDisabled
            ? time => isTimeDisabled(day, time, { position, range })
            : undefined,
      }}
    />
  )
}
