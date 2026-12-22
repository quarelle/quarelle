import '../../../theme/src/theme.css'
import {
  renderDateField,
  type DateTimeFieldProps,
  type ClockSlot,
} from '../date/DateField'
import { TimeField, TimeSegments, minuteStep } from '../time/TimeField'
import local from '../date/DateField.module.css'

/** Enter one local date and time using segments or a shared picker. */
export function DateTimeField(props: DateTimeFieldProps) {
  return renderDateField(props, DateClock)
}

const DateClock: ClockSlot = ({
  picker,
  ui,
  props,
  draft,
  commit,
  onEnter,
  blocked,
  unavailable,
}) => {
  const { locale, messages, names, typedRef, focus } = ui
  const step = minuteStep(props.step)
  return picker ? (
    <TimeField
      label={messages.time ?? (names.russian ? 'Время' : 'Time')}
      step={step}
      locale={locale}
      disabled={blocked}
      embedded={{ typedRef, draft, commit, onEnter, unavailable }}
    />
  ) : (
    <span className={local.time}>
      <TimeSegments
        typedRef={typedRef}
        locale={locale}
        draft={draft}
        commit={commit}
        step={step}
        disabled={props.disabled}
        readOnly={props.readOnly || props.pending}
        onEnter={onEnter}
        onPrevious={() => focus(2)}
      />
    </span>
  )
}
