import '../../theme/src/theme.css'
import { forwardRef, type ComponentPropsWithoutRef } from 'react'
import { validateForm } from './validation'
/** Native form attributes. Set noValidate to bypass validation for all submissions. */
export type FormProps = ComponentPropsWithoutRef<'form'> & {
  /** Form fields and actions. */
  children?: ComponentPropsWithoutRef<'form'>['children']
  /** Reset handler. Restore initial values for controlled fields. */
  onReset?: ComponentPropsWithoutRef<'form'>['onReset']
  /** Runs after successful validation or an explicit bypass. */
  onSubmit?: ComponentPropsWithoutRef<'form'>['onSubmit']
  /**
   * Skip validation on every submission.
   *
   * @defaultValue `false`
   */
  noValidate?: ComponentPropsWithoutRef<'form'>['noValidate']
}
/** Validate on submission using inline field messages and focus the first invalid control. */
export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(
  { onSubmitCapture, noValidate, ...props },
  ref,
) {
  return (
    <form
      {...props}
      ref={ref}
      noValidate
      data-qrl-form={noValidate ? undefined : ''}
      onSubmitCapture={event => {
        if (event.target !== event.currentTarget) return
        const button = (event.nativeEvent as SubmitEvent).submitter
        if (!noValidate && !button?.hasAttribute('formnovalidate')) {
          let valid = false
          try {
            valid = validateForm(event.currentTarget)
          } finally {
            if (!valid) {
              event.preventDefault()
              event.stopPropagation()
            }
          }
          if (!valid) return
        }
        onSubmitCapture?.(event)
      }}
    />
  )
})
