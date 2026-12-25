import { uiText } from '../../locale/src/UiLocaleProvider'
import * as copy from '../../locale/src/messages'
import type { TextFieldProps } from './text/textProps'
import '../../theme/src/theme.css'
import { forwardRef, useImperativeHandle, useRef } from 'react'
import { useClippedValue } from './editing/useClippedValue'
import { useTextControl } from './text/useTextControl'
import { Tooltip } from '../../tooltip/src'
import { IconButton as BuiltinIconButton } from '../../icon-button/src'
import { useRoleComponent } from '../../roles/src/useRoleComponent'
import { IconButtonContext } from '../../icon-button/src/IconButtonContext'
import { useUiIcons } from '../../icons/src/uiIcons'
import { Field } from './control/Field'
import { FieldLayout } from './layout/FieldLayout'

export type { TextFieldProps } from './text/textProps'

/** Single-line string input. The ref points to the native input. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    { type = 'text', clearable = false, start, end, ...props },
    ref,
  ) {
    const { clear: ClearIcon } = useUiIcons()
    const IconButton = useRoleComponent(IconButtonContext, BuiltinIconButton)
    const input = useRef<HTMLInputElement>(null)
    useImperativeHandle(ref, () => input.current!, [])
    const {
      layout,
      control,
      locked,
      ru,
      messages,
      editValue,
      editing,
      setEditing,
    } = useTextControl(input, type, props)
    const clipped = useClippedValue(input, control.value)
    const hint = type !== 'password' && clipped && !editing ? control.value : ''
    return (
      <FieldLayout {...layout}>
        {bindings => (
          <Tooltip title={hint} interactive>
            <Field
              {...control}
              {...bindings}
              start={start}
              type={type}
              ref={input}
              onClick={() => setEditing(true)}
              onBlur={() => setEditing(false)}
              end={
                <>
                  {end}
                  {clearable && !locked && control.value !== '' && (
                    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: instance override.
                    <IconButton
                      type="button"
                      shape="square"
                      size="compact"
                      label={messages.clearField ?? uiText(copy.clearField, ru)}
                      onMouseDown={event => event.preventDefault()}
                      onClick={() => {
                        input.current?.focus()
                        editValue('')
                      }}
                    >
                      <ClearIcon />
                    </IconButton>
                  )}
                </>
              }
            />
          </Tooltip>
        )}
      </FieldLayout>
    )
  },
)
