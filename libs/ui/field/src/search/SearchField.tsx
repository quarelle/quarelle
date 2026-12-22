import {
  type RefObject,
  useId,
  useContext,
  useRef,
  type ReactElement,
  type ReactNode,
} from 'react'
import { useRoleComponent } from '../../../roles/src/useRoleComponent'
import { IconButtonContext } from '../../../icon-button/src/IconButtonContext'
import { IconButton as BuiltinIconButton } from '../../../icon-button/src'
import { useUiIcons } from '../../../icons/src/uiIcons'
import { FieldContext } from '../control/FieldContext'
import { useRoleField, type FieldProps } from '../control/Field'
import hidden from '../../../styles/src/visuallyHidden.module.css'
import styles from '../control/Field.module.css'
import clsx from 'clsx'

interface SearchFieldButton {
  label: string
  /** Элемент кнопки в композите — кнопка тулбара Base UI. */
  render?: ReactElement
  'data-testid'?: string
}

interface SearchFieldProps extends Omit<
  FieldProps,
  'start' | 'end' | 'children'
> {
  gridField?: boolean
  showIcon?: boolean
  inputRef?: RefObject<HTMLInputElement | null>
  clear?: SearchFieldButton & { onClick: () => void }
  hint?: ReactNode
}

/** Общая разметка поиска. Команды и задержку поиска задаёт владелец запроса. */
export function SearchField({
  gridField,
  showIcon,
  inputRef,
  clear: action,
  hint,
  className,
  ...props
}: SearchFieldProps) {
  const IconButton = useRoleComponent(IconButtonContext, BuiltinIconButton)
  const { clear: ClearIcon, search: SearchIcon } = useUiIcons()
  const adapter = useContext(FieldContext)
  const local = useRef<HTMLInputElement>(null)
  const input = inputRef ?? local
  const clear =
    props.disabled || props.readOnly || props.value === '' ? undefined : action
  const field = useRoleField(
    {
      ...props,
      start: showIcon && (
        <span className={styles.searchIcon} data-icon="" aria-hidden>
          <SearchIcon width={16} height={16} />
        </span>
      ),
      end: (hint != null || clear) && (
        <>
          {hint}
          {clear && (
            // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
            <IconButton
              shape="square"
              size="compact"
              label={clear.label}
              render={clear.render}
              onClick={() => {
                clear.onClick()
                input.current?.focus()
              }}
              data-testid={clear['data-testid']}
            >
              <ClearIcon />
            </IconButton>
          )}
        </>
      ),
    },
    input,
    gridField ? adapter : undefined,
  )
  return (
    <div className={clsx(styles.search, className)} data-search-field="">
      {field}
    </div>
  )
}

/** Только поиск с пояснением подключает кнопку и доступное описание. */
export function useSearchHint(hint?: SearchFieldButton & { icon: ReactNode }) {
  const id = useId()
  const IconButton = useRoleComponent(IconButtonContext, BuiltinIconButton)
  if (!hint) return {}
  const { icon, ...button } = hint
  return {
    'aria-describedby': id,
    hint: (
      <>
        {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: подмена кнопки из карты экземпляра. */}
        <IconButton shape="square" size="compact" {...button}>
          {icon}
        </IconButton>
        <span
          id={id}
          className={hidden['visually-hidden']}
          data-visually-hidden=""
        >
          {hint.label}
        </span>
      </>
    ),
  }
}
