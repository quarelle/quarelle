import '../../theme/src/theme.css'
import ring from '../../ring-states/src/ringStates.module.css'
/** Indeterminate activity indicator. */
export interface SpinnerProps {
  /**
   * Diameter in pixels.
   *
   * @defaultValue `16`
   */
  size?: number
  /** Status name. Omit to hide the spinner from screen readers. */
  label?: string
}
/** Indicates work in progress without estimating its duration. */
export function Spinner({ size = 16, label }: SpinnerProps) {
  const name = label?.trim() || undefined
  return (
    <span
      data-qrl-ui=""
      data-spinner=""
      className={ring.spinner}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        flexShrink: 0,
        verticalAlign: 'middle',
      }}
      role={name ? 'status' : undefined}
      aria-label={name}
      aria-hidden={name ? undefined : true}
    />
  )
}
