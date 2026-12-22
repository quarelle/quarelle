import { useOptionalUiComponent } from '../../../../grid/rendering/src/controls/components'
import { SelectAdapter } from '../../../options/src/SelectAdapter'
import { usePopupScroller } from '../../../../ui/popup/src/scroll/useScrollFade'
import { ThemePortal } from '../../../../ui/theme/src/portalContainer'
/** Выбор условия фильтра колонки (ADR 0045, §4): общий у панелей всех типов. */
import type { RefObject } from 'react'

import { Select } from '@base-ui/react/select'

import {
  PopupItem,
  PopupItemMark,
} from '../../../../ui/popup/src/items/PopupItem'
import { PopupSurface } from '../../../../ui/popup/src/surface/PopupSurface'
import { SelectTrigger } from '../../../../ui/select-trigger/src/SelectTrigger'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { useTriggerWidth } from '../../../../ui/popup/src/surface/useTriggerWidth'

import styles from './FilterPanel.module.css'
import { columnFilteringLabels } from './labels'

interface OperatorSelectProps<T extends string> {
  value: T
  operators: readonly T[]
  labelOf: (operator: T) => string
  onChange: (operator: T) => void
  triggerRef?: RefObject<{ focus(): void } | null>
}

export const OperatorSelect = <T extends string>({
  value,
  operators,
  labelOf,
  onChange,
  triggerRef,
}: OperatorSelectProps<T>) => {
  const Control = useOptionalUiComponent('Select')
  const labels = useLocalization()
  const scroller = usePopupScroller()
  const {
    setTrigger,
    onOpenChange: measureTrigger,
    popupStyle,
  } = useTriggerWidth()
  if (Control)
    return (
      <SelectAdapter
        control={Control}
        fullWidth
        triggerRef={triggerRef}
        label={columnFilteringLabels(labels).filterCondition}
        choice={{
          value,
          options: operators.map(key => ({ value: key, label: labelOf(key) })),
          onValueChange: (key: string) => {
            const operator = operators.find(item => item === key)
            if (operator !== undefined) onChange(operator)
          },
        }}
      />
    )
  return (
    <Select.Root
      value={value}
      onOpenChange={measureTrigger}
      onValueChange={next => {
        if (next !== null) onChange(next)
      }}
    >
      <Select.Trigger
        ref={node => {
          setTrigger(node)
          if (triggerRef) triggerRef.current = node
        }}
        render={<SelectTrigger className={styles.trigger} />}
        aria-label={columnFilteringLabels(labels).filterCondition}
        data-testid="filter-operator"
      >
        <Select.Value>{labelOf(value)}</Select.Value>
      </Select.Trigger>
      <ThemePortal primitive={Select.Portal}>
        <PopupSurface
          positioner={
            <Select.Positioner
              side="bottom"
              align="start"
              alignItemWithTrigger={false}
            />
          }
          popup={<Select.Popup style={popupStyle} />}
        >
          <Select.List {...scroller}>
            {operators.map(operator => (
              <PopupItem
                key={operator}
                render={<Select.Item value={operator} />}
                data-operator={operator}
                label={
                  <Select.ItemText render={<span />}>
                    {labelOf(operator)}
                  </Select.ItemText>
                }
                end={
                  <PopupItemMark
                    render={<Select.ItemIndicator />}
                    status="checked"
                  />
                }
              />
            ))}
          </Select.List>
        </PopupSurface>
      </ThemePortal>
    </Select.Root>
  )
}
