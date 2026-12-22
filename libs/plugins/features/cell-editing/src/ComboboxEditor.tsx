import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
} from 'react'
import { useLocalization } from '../../../../grid/engine/src/localization'
import type { OptionValue } from '../../../../grid/engine/src/columns/columnOptions'
import {
  useUiComponent,
  type UiRoleProps,
} from '../../../../grid/rendering/src/controls/components'
import { useOptionPortal } from '../../../options/src/useOptionPortal'
import { Button as BuiltinButton } from '../../../../ui/button/src'
import { ClearValue, EditPopover } from './EditPopover'
import { cellEditingLabels } from './labels'
import type { CellEditorProps } from './types'
import {
  lookupValue,
  useMultipleLookupEditor,
  useSingleLookupEditor,
} from './useLookupEditor'
import styles from './EditPopover.module.css'

type Props = CellEditorProps & {
  multiple: boolean
  control: ComponentType<UiRoleProps['Combobox']>
}
type Model =
  | ReturnType<typeof useSingleLookupEditor>
  | ReturnType<typeof useMultipleLookupEditor>
const encode = (value: OptionValue) => typeof value + ':' + String(value)

export function ComboboxEditor(props: Props) {
  return props.multiple ? <Multiple {...props} /> : <Single {...props} />
}
function Single(props: Props) {
  const editor = useSingleLookupEditor(props)
  return <Panel props={props} editor={editor} />
}
function Multiple(props: Props) {
  const editor = useMultipleLookupEditor(props)
  return <Panel props={props} editor={editor} />
}

function Panel({ props, editor }: { props: Props; editor: Model }) {
  return (
    <EditPopover
      nested
      text={props.text}
      label={props.label}
      testId="edit-combobox"
      initialFocus={popup =>
        popup?.querySelector<HTMLInputElement>('input:not([type=hidden])') ??
        true
      }
      onLeave={editor.leave}
      onCancel={editor.cancel}
    >
      <div className={styles.lookupRow}>
        <Search props={props} editor={editor} />
        <ClearValue onClear={editor.clear} />
      </div>
    </EditPopover>
  )
}

function Search({ props, editor }: { props: Props; editor: Model }) {
  const { control: Control, cell, label } = props
  const { host, portal } = useOptionPortal()
  const labels = cellEditingLabels(useLocalization())
  const Button = useUiComponent('Button', BuiltinButton)
  const focus = useRef<{ focus(): void }>(null)
  const [open, setOpen] = useState(true)
  const [composition, setComposition] = useState<string | null>(null)
  const composing = useRef(false)
  const status = editor.waitingForQuery ? 'loading' : editor.status
  const expanded = open && status !== 'error'
  // Enter must never accept a position inherited from a previous query.
  const intent = useRef<'idle' | 'navigate' | 'search'>('idle')
  useLayoutEffect(() => {
    if (host) focus.current?.focus()
  }, [host])
  const options = useMemo(
    () =>
      status === 'ready'
        ? editor.options.map(({ value, label, disabled }) => ({
            value: encode(value),
            label,
            disabled,
          }))
        : [],
    [editor.options, status],
  )
  const draft =
    'draft' in editor ? editor.draft : props.value == null ? [] : [props.value]
  const selected = draft.map(item => lookupValue(cell, item))
  const keys = new Map<string, OptionValue>()
  for (const item of [...editor.options, ...selected])
    keys.set(encode(item.value), item.value)
  const picked = selected.map(({ value, label }) => ({
    value: encode(value),
    label,
  }))
  function query(text: string) {
    if (composing.current) {
      setComposition(text)
      return
    }
    intent.current = 'search'
    editor.setQuery(text)
    setOpen(true)
  }
  const selection =
    'changeSelection' in editor
      ? {
          multiple: true as const,
          value: picked,
          onValueChange: (values: readonly string[]) => {
            if (
              status !== 'ready' ||
              composing.current ||
              new Set(values).size !== values.length ||
              values.some(v => !keys.has(v))
            )
              return
            intent.current = 'idle'
            editor.changeSelection(values.map(v => keys.get(v)!))
          },
        }
      : {
          multiple: false as const,
          value: picked[0] ?? null,
          onValueChange: (value: string) => {
            const key = keys.get(value)
            if (status === 'ready' && !composing.current && key !== undefined)
              editor.select(key)
          },
        }
  return (
    <div
      className={styles.lookup}
      onCompositionStartCapture={() => {
        composing.current = true
        setComposition(editor.query)
      }}
      onCompositionEndCapture={event => {
        composing.current = false
        setComposition(null)
        if (event.target instanceof HTMLInputElement) query(event.target.value)
      }}
      onKeyDownCapture={event => {
        if (
          composing.current ||
          event.nativeEvent.isComposing ||
          event.nativeEvent.keyCode === 229
        ) {
          event.stopPropagation()
          return
        }
        if (event.key === 'Tab') {
          event.stopPropagation()
          setOpen(false)
          return
        }
        if (event.key === 'Escape' && expanded) {
          event.preventDefault()
          event.stopPropagation()
          setOpen(false)
          intent.current = 'idle'
          return
        }
        if (!(event.target instanceof HTMLInputElement)) return
        const arrow = event.key === 'ArrowDown' || event.key === 'ArrowUp'
        if (!arrow && event.key !== 'Enter') return
        if (arrow && options.some(o => !o.disabled)) {
          intent.current = 'navigate'
          setOpen(true)
          return
        }
        if (
          !arrow &&
          status === 'ready' &&
          expanded &&
          intent.current === 'navigate'
        )
          return
        event.preventDefault()
        event.stopPropagation()
        if (
          !arrow &&
          'confirm' in editor &&
          status === 'ready' &&
          (!expanded || intent.current === 'idle')
        )
          editor.confirm()
      }}
    >
      {portal}
      {host && (
        <Control
          {...selection}
          ref={focus}
          portalContainer={host}
          label={label}
          options={options}
          open={expanded}
          onOpenChange={setOpen}
          status={status}
          loadingLabel={labels.editLoadingOptions}
          emptyLabel={labels.editNoOptions}
          query={composition ?? editor.query}
          onQueryChange={query}
        />
      )}
      {status === 'error' && (
        <>
          <div role="alert">{editor.error || labels.editOptionsError}</div>
          {/* eslint-disable-next-line react-hooks/static-components -- Per-grid Button role (ADR 0243). */}
          <Button
            variant="ghost"
            onClick={() => {
              focus.current?.focus()
              setOpen(true)
              editor.retry?.()
            }}
          >
            {labels.editRetry}
          </Button>
        </>
      )}
    </div>
  )
}
