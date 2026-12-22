import type { CollectionPresentation } from '../../selection/src/useCollectionPresentation'
import { useUiMessages, isRussian } from '../../locale/src/UiLocaleProvider'
import hidden from '../../styles/src/visuallyHidden.module.css'
import {
  useOptionalRoleComponent,
  useRoleComponent,
} from '../../roles/src/useRoleComponent'
import { ButtonContext } from '../../button/src/ButtonContext'
import {
  LoadMoreErrorContentContext,
  type LoadMoreErrorContentProps,
} from '../../stub/src/LoadMoreErrorContentContext'
import { Button as BuiltinButton } from '../../button/src'
import { useCompactLoadError } from '../../stub/src/States'
import { EmptyState, LoadErrorState } from '../../stub/src'
import {
  collectionState,
  type CollectionProps,
} from '../../selection/src/collection'
import { ListBoxSkeleton } from './ListBoxSkeleton'
import styles from './ListBox.module.css'

// Grid adapters require a retry action. The built-in block also supports read-only errors.
function PageError({
  onRetry,
  ...props
}: {
  title: string
  reason?: string
  retryLabel: string
  onRetry?: () => void
}) {
  const Custom = useOptionalRoleComponent<LoadMoreErrorContentProps>(
    LoadMoreErrorContentContext,
  )
  const fallback = useCompactLoadError(
    { title: props.title, description: props.reason },
    { label: props.retryLabel, onClick: onRetry },
  )
  return Custom && onRetry ? (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: the provider supplies a stable component.
    <Custom {...props} onRetry={onRetry} />
  ) : (
    fallback
  )
}

function disableMessage(node: HTMLDivElement | null) {
  if (node) node.inert = true
}

type Props = {
  presentation: CollectionPresentation
  source: CollectionProps
  query: string
  lang?: string
  popup?: boolean
  empty: boolean
  returnFocus: () => void
}

export function CollectionStatus({
  presentation,
  source,
  query,
  lang,
  popup,
  empty,
  returnFocus,
}: Props) {
  const messages = useUiMessages()
  const ru = isRussian(lang ?? 'en')
  const { failed, loading, refreshing } = collectionState(source, query)
  const { loadingState, loadErrorMessage, onRetry } = source
  const Button = useRoleComponent(ButtonContext, BuiltinButton)
  const more =
    loadingState === 'loadingMore' || loadingState === 'loadMoreError'
  const run =
    failed && onRetry
      ? () => {
          returnFocus()
          onRetry()
        }
      : undefined
  const retry = messages.retry ?? (ru ? 'Повторить' : 'Retry')
  const failure =
    (more ? messages.loadMoreOptionsError : messages.loadOptionsError) ??
    (ru
      ? 'Не удалось загрузить варианты'
      : more
        ? 'Could not load more options'
        : 'Could not load options')
  if (empty) {
    const { retained, result, skeleton } = presentation
    const loadingLabel =
      messages.loadingOptions ?? (ru ? 'Загрузка вариантов' : 'Loading options')
    if (loading && !retained)
      return (
        <ListBoxSkeleton
          waiting={!skeleton}
          popup={popup}
          label={loadingLabel}
        />
      )
    const filtered = retained?.filtered ?? !!query.trim()
    const attributes = retained
      ? { ref: disableMessage, 'aria-hidden': true, role: 'presentation' }
      : { ref: result }
    return (
      <>
        {retained && (
          <span className={hidden['visually-hidden']} role="status">
            {loadingLabel}
          </span>
        )}
        {(retained?.failed ?? failed) ? (
          <LoadErrorState
            key={retained ? 'retained' : 'current'}
            className={styles.message}
            {...attributes}
            size="compact"
            title={failure}
            description={retained ? retained.reason : loadErrorMessage}
            retryLabel={retry}
            onRetry={
              retained ? (retained.retry ? () => undefined : undefined) : run
            }
          />
        ) : (
          <EmptyState
            key={retained ? 'retained' : 'current'}
            className={styles.message}
            {...attributes}
            size="compact"
            title={
              filtered
                ? (messages.noResults ??
                  (ru ? 'Ничего не найдено' : 'No results found'))
                : (messages.noOptions ?? (ru ? 'Нет вариантов' : 'No options'))
            }
          />
        )}
      </>
    )
  }
  const label =
    messages.updatingOptions ??
    (ru ? 'Обновление списка…' : 'Updating options…')
  return (
    <>
      {(loadingState !== undefined || source.resultsQuery !== undefined) && (
        <span role="status" className={hidden['visually-hidden']}>
          {refreshing
            ? label
            : more && loading
              ? (messages.loadingMoreOptions ??
                (ru
                  ? 'Загрузка следующих вариантов…'
                  : 'Loading more options…'))
              : null}
        </span>
      )}
      {loadingState === 'loadMoreError' ? (
        <div className={styles.pageError} role="alert">
          <PageError
            title={failure}
            reason={loadErrorMessage}
            retryLabel={retry}
            onRetry={run}
          />
        </div>
      ) : (
        failed && (
          <div className={styles.status}>
            <span role="alert">{loadErrorMessage || failure}</span>
            {run && (
              // eslint-disable-next-line react-hooks/static-components -- Resolve the configured action button.
              <Button type="button" onClick={run}>
                {retry}
              </Button>
            )}
          </div>
        )
      )}
    </>
  )
}
