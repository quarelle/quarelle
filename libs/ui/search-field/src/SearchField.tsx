import * as copy from '../../locale/src/messages'
import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { uiText, useUiLocale } from '../../locale/src/UiLocaleProvider'
import { SearchField as SearchInput } from '../../field/src/search/SearchField'
import { useFormReset } from '../../form/src/useFieldForm'
/** A search query with an optional explicit Enter action. */
export interface SearchFieldProps {
  /** Accessible name. */
  label: string
  /** Controlled query. */
  value?: string
  /**
   * Initial query for reset.
   *
   * @defaultValue `''`
   */
  defaultValue?: string
  /** Input and clearing. */
  onValueChange?: (query: string) => void
  /** Handle Enter instead of form submission. */
  onSearch?: (query: string) => void
  /** FormData key. */
  name?: string
  /** Example query. */
  placeholder?: string
  /**
   * Language of the clear action.
   *
   * @defaultValue Provider, HTML lang, then en
   */
  lang?: string
  /**
   * Disable the field.
   *
   * @defaultValue `false`
   */
  disabled?: boolean
  /**
   * Prevent editing.
   *
   * @defaultValue `false`
   */
  readOnly?: boolean
  /**
   * Show the search icon.
   *
   * @defaultValue `true`
   */
  showIcon?: boolean
}
/** Search as the user types or handle Enter explicitly. The ref points to the input. */
export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(
  function SearchField(
    {
      label,
      value,
      defaultValue = '',
      onValueChange,
      onSearch,
      showIcon = true,
      ...props
    },
    ref,
  ) {
    const input = useRef<HTMLInputElement>(null)
    useImperativeHandle(ref, () => input.current!, [])
    const { ru, lang, messages } = useUiLocale(input, props.lang)
    const [local, setLocal] = useState(defaultValue)
    const query = (value ?? local).replace(/[\r\n]/g, '')
    useFormReset(
      input,
      () => setLocal(defaultValue),
      undefined,
      (value ?? defaultValue).replace(/[\r\n]/g, ''),
    )
    const locked = props.disabled || props.readOnly
    function change(next: string) {
      if (locked) return
      if (value === undefined) setLocal(next)
      onValueChange?.(next)
    }
    return (
      <SearchInput
        {...props}
        inputRef={input}
        lang={lang}
        type="search"
        aria-label={label}
        showIcon={showIcon}
        value={query}
        onChange={event => change(event.currentTarget.value)}
        clear={{
          label: messages.clearSearch ?? uiText(copy.clearSearch, ru),
          onClick: () => change(''),
        }}
        onKeyDown={event => {
          if (event.defaultPrevented) return
          if (event.nativeEvent.isComposing) {
            if (event.key === 'Escape' || event.key === 'Enter')
              event.stopPropagation()
            return
          }
          if (event.key === 'Escape' && query && !locked) {
            event.preventDefault()
            event.stopPropagation()
            change('')
          }
          if (event.key === 'Enter' && onSearch) {
            event.preventDefault()
            if (!event.repeat) onSearch(event.currentTarget.value)
          }
        }}
      />
    )
  },
)
