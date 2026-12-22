import type { TextAreaProps } from '../text/textProps'
import '../../../theme/src/theme.css'
import {
  forwardRef,
  useRef,
  useImperativeHandle,
  type CSSProperties,
} from 'react'
import { FieldLayout } from '../layout/FieldLayout'
import { useTextControl } from '../text/useTextControl'
import field from '../control/Field.module.css'
import styles from './TextArea.module.css'

export type { TextAreaProps } from '../text/textProps'

function lines(count: number | undefined, fallback: number) {
  return count && Number.isInteger(count) && count > 0 ? count : fallback
}

/** Multiline editor with a visible label. The ref points to the native textarea. */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  function TextArea({ autoSize, rows, onKeyDown, ...props }, ref) {
    const input = useRef<HTMLTextAreaElement>(null)
    useImperativeHandle(ref, () => input.current!, [])
    const { layout, control } = useTextControl(input, 'textarea', props)
    const limits = typeof autoSize === 'object' ? autoSize : undefined
    const min = lines(autoSize ? limits?.minRows : rows, 3)
    const max = lines(limits?.maxRows, 0)
    const size = {
      '--area-min': min,
      '--area-max': max ? Math.max(max, min) : undefined,
    } as CSSProperties
    return (
      <FieldLayout {...layout}>
        {({ invalid, ...bindings }) => (
          <div className={styles.box} style={size}>
            <textarea
              {...bindings}
              {...control}
              aria-invalid={invalid || undefined}
              rows={min}
              ref={input}
              onKeyDown={onKeyDown}
              className={field.field + ' ' + styles.area}
            />
            {/* Measure wrapping in the same grid cell without moving the caret. */}
            {autoSize && (
              <div
                className={field.field + ' ' + styles.measure}
                aria-hidden="true"
              >
                {control.value + '\u200b'}
              </div>
            )}
          </div>
        )}
      </FieldLayout>
    )
  },
)
