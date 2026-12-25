import '../../theme/src/theme.css'
import {
  EmptyStateIllustration,
  LoadErrorIllustration,
} from '../../icons/src/EmptyStateIllustration'
import {
  forwardRef,
  type ReactElement,
  type Ref,
  type MouseEventHandler,
  type KeyboardEventHandler,
} from 'react'
import clsx from 'clsx'

import { Button as BuiltinButton } from '../../button/src'
import { useRoleComponent } from '../../roles/src/useRoleComponent'
import { ButtonContext } from '../../button/src/ButtonContext'
import { useUiIcons } from '../../icons/src/uiIcons'
import { Stub, type StubProps } from './Stub'
import styles from './Stub.module.css'

export type EmptyStateProps = Omit<StubProps, 'media'>
/** An empty result with the current theme's default illustration. */
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState({ className, ...props }, ref) {
    const { emptyState: Picture = EmptyStateIllustration } = useUiIcons()
    return (
      <Stub
        {...props}
        ref={ref}
        className={clsx(styles.result, className)}
        media={<Picture width={160} height={160} />}
      />
    )
  },
)

export interface LoadErrorStateProps extends Omit<EmptyStateProps, 'action'> {
  /** Retry label. Supply it with onRetry. */
  retryLabel?: string
  /** Starts a new request. */
  onRetry?: () => void
  /**
   * Blocks another retry during a request.
   *
   * @defaultValue `false`
   */
  pending?: boolean
  /** Test ID of the retry button. */
  retryTestId?: string
}

type RetryAction = {
  label?: string
  onClick?: MouseEventHandler<HTMLButtonElement>
  onKeyDown?: KeyboardEventHandler<HTMLButtonElement>
  pending?: boolean
  testId?: string
  wrapAction?: (button: ReactElement) => ReactElement
  attributes?: Record<string, string>
}
/** A failed page inside an existing collection. The host owns focus and layout. */
export function useCompactLoadError(
  {
    title,
    description,
    className,
  }: Pick<StubProps, 'title' | 'description' | 'className'>,
  retry: RetryAction,
) {
  return useLoadErrorStub(
    {
      title,
      description,
      size: 'compact',
      className: clsx(styles.pageError, className),
    },
    retry,
  )
}
/** Shared composition for initial and incremental failures. */
export function useLoadErrorStub(
  props: Omit<StubProps, 'action'>,
  retry: RetryAction,
  ref?: Ref<HTMLDivElement>,
) {
  const { retry: RetryIcon } = useUiIcons()
  const Button = useRoleComponent(ButtonContext, BuiltinButton)
  const button = retry.onClick && retry.label && (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
    <Button
      onClick={retry.onClick}
      onKeyDown={retry.onKeyDown}
      pending={retry.pending}
      data-testid={retry.testId}
      start={<RetryIcon width={16} height={16} aria-hidden="true" />}
      {...retry.attributes}
    >
      {retry.label}
    </Button>
  )
  const action = button && retry.wrapAction ? retry.wrapAction(button) : button
  return <Stub {...props} ref={ref} action={action} />
}
/** A failed initial load. The caller owns the request and its result. */
export const LoadErrorState = forwardRef<HTMLDivElement, LoadErrorStateProps>(
  function LoadErrorState(
    { className, retryLabel, onRetry, pending, retryTestId, ...props },
    ref,
  ) {
    const { loadErrorState: Picture = LoadErrorIllustration } = useUiIcons()
    return useLoadErrorStub(
      {
        role: 'alert',
        ...props,
        className: clsx(styles.result, className),
        media: <Picture width={160} height={160} />,
      },
      {
        label: retryLabel,
        onClick: onRetry && (() => onRetry()),
        pending,
        testId: retryTestId,
      },
      ref,
    )
  },
)
