import {
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentType,
  type Ref,
} from 'react'
import { useOptionPortal } from './useOptionPortal'
import type {
  SelectChoice,
  SelectRoleProps,
} from '../../../grid/engine/src/values/fieldRoles'

type FocusTarget = { focus(): void }

interface Props {
  control: ComponentType<SelectRoleProps>
  choice: SelectChoice<number> | SelectChoice<string>
  label: string
  fullWidth?: boolean
  triggerRef?: Ref<FocusTarget>
  onOpenChange?: (open: boolean) => void
}

function numeric(choice: Props['choice']): choice is SelectChoice<number> {
  return typeof choice.value === 'number'
}

// A dedicated host keeps the dropdown outside clipping panels, with the grid's
// theme and dismissal boundary. Do not register the app's entire portal root.
export function SelectAdapter({
  control: Control,
  choice,
  label,
  fullWidth = false,
  triggerRef,
  onOpenChange,
}: Props) {
  const { host, portal } = useOptionPortal()
  const [open, setOpen] = useState(false)
  // The parent can request focus before the portal ref is attached.
  const trigger = useRef<FocusTarget | null>(null)
  const pendingFocus = useRef(false)
  useImperativeHandle(
    triggerRef,
    () => ({
      focus() {
        if (trigger.current) trigger.current.focus()
        else pendingFocus.current = true
      },
    }),
    [],
  )
  const bind = useCallback((node: FocusTarget | null) => {
    trigger.current = node
    if (node && pendingFocus.current) {
      pendingFocus.current = false
      node.focus()
    }
  }, [])
  const select = (key: string | number) => {
    if (!choice.options.some(option => option.value === key)) return
    if (numeric(choice)) {
      if (typeof key === 'number') choice.onValueChange(key)
    } else if (typeof key === 'string') choice.onValueChange(key)
  }
  return (
    <div
      onKeyDown={event => {
        if (open && event.key === 'Escape') event.stopPropagation()
      }}
    >
      {portal}
      {host && (
        <Control
          {...choice}
          label={label}
          fullWidth={fullWidth}
          ref={bind}
          portalContainer={host}
          onValueChange={select}
          onOpenChange={next => {
            if (next !== open) {
              setOpen(next)
              onOpenChange?.(next)
            }
          }}
        />
      )}
    </div>
  )
}
