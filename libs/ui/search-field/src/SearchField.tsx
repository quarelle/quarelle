import { forwardRef, useImperativeHandle, useRef, useState } from 'react'
import { useUiLocale } from '../../locale/src/UiLocaleProvider'
import { SearchField as SearchInput } from '../../field/src/search/SearchField'
import { useFormReset } from '../../form/src/useFieldForm'

/** A search query with an optional explicit Enter action. */
export interface SearchFieldProps {
  /** Accessible name of the search input. */
  label: string
  /** Controlled query. */
  value?: string
  /** Initial query restored by form reset in uncontrolled mode. */
  defaultValue?: string
  /** Called on input and clearing. */
  onValueChange?: (query: string) => void
  /** Handle Enter instead of implicitly submitting the form. */
  onSearch?: (query: string) => void
  name?: string
  placeholder?: string
  lang?: string
  disabled?: boolean
  readOnly?: boolean
  /** Show the decorative search icon. Defaults to true. */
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
          label:
            messages.clearSearch ?? (ru ? 'Очистить поиск' : 'Clear search'),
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
