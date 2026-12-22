import { openStatusSource } from '../../../action-feedback/src/openStatusSource'
import type { IconReference } from '../../../../grid/engine/src/iconReference'
import { List } from 'lucide-react'
import { statusIndicatorsLabels } from '../../../status-indicators/src/labels'
import { statusSummaryLabels } from './labels'
import { useRef, useState } from 'react'
import { indicatorValue, orderedSummary, summaryPreview } from './preview'
import { Popover } from '@base-ui/react/popover'
import type { StatusBarComponentProps } from '../../../../grid/engine/src/assembly/createSlots'
import { useLocalization } from '../../../../grid/engine/src/localization'
import { useTableState } from '../../../../grid/engine/src/state/reactivity'
import type { StatusIndicatorValue } from '../../../../grid/engine/src/panels/statusIndicators'
import { useVisibleViewSettingsSections } from '../../../../grid/engine/src/panels/useVisibleViewSettingsSections'
import {
  useIconElement,
  useIcons,
  useIconOverrides,
} from '../../../../grid/rendering/src/icons'
import { Button as BuiltinButton } from '../../../../ui/button/src'
import { useUiComponent } from '../../../../grid/rendering/src/controls/components'
import { PopupSurface } from '../../../../ui/popup/src/surface/PopupSurface'
import { PopupNavItem } from '../../../../ui/popup/src/levels/PopupNavItem'
import styles from './StatusSummary.module.css'
import popupStyles from '../../../../ui/popup/src/scroll/scrollFade.module.css'
import { PopupPanel } from '../../../../ui/popup/src/panel/PopupPanel'
import { useScrollFade } from '../../../../ui/popup/src/scroll/useScrollFade'
import { ThemePortal } from '../../../../ui/theme/src/portalContainer'

function IndicatorIcon({ name }: { name?: IconReference }) {
  const { info: Info } = useIcons()
  return useIconElement(name, 16) ?? <Info width={16} height={16} />
}

export function StatusSummaryButton({ table }: StatusBarComponentProps) {
  const Button = useUiComponent('Button', BuiltinButton)
  const labels = useLocalization()
  const { title } = statusSummaryLabels(labels)
  const { statusSummary: ListIcon = List } = useIconOverrides()
  useVisibleViewSettingsSections(table)
  const indicators = table.options.statusIndicators ?? []
  useTableState(table, state =>
    indicators.flatMap(item =>
      item.slices.map(
        key => (state as unknown as Record<string, unknown>)[key],
      ),
    ),
  )
  const trigger = useRef<HTMLButtonElement>(null)
  const transferring = useRef(false)
  const scroller = useScrollFade<HTMLDivElement>()
  const [open, setOpen] = useState(false)
  const values = new Map<string, StatusIndicatorValue>()
  for (const item of indicators) {
    const value = item.read(table, labels)
    if (value) values.set(item.id, value)
  }
  const hidden = values.get('matched')
  if (hidden) {
    values.delete('matched')
    for (const id of ['table', 'pages', 'loaded', 'page']) {
      const total = values.get(id)
      if (!total) continue
      values.set(id, {
        ...total,
        detail: statusIndicatorsLabels(labels).hasHidden,
        settingsSection: hidden.settingsSection,
        openSource: hidden.openSource,
      })
      break
    }
  }
  for (const [id, value] of values) {
    const section = value.settingsSection
    const target = section && { widget: 'settings' as const, section }
    values.set(
      id,
      target && table.navigation.canOpen(target) && !value.openSource
        ? {
            ...value,
            openSource: origin => {
              openStatusSource(table.navigation, target, origin)
            },
          }
        : value,
    )
  }
  const {
    order,
    preview,
    maxPreview = 2,
  } = table.options.statusSummaryOptions ?? {}
  const ordered = orderedSummary(values, order)
  const hasSource = Array.from(ordered.values()).some(item => item.openSource)
  const texts = summaryPreview(
    ordered,
    preview,
    maxPreview,
    table.options.locale,
  )
  const previewText = texts.join(' · ')
  if (!values.size) {
    if (open) setOpen(false)
    return null
  }
  return (
    <Popover.Root
      open={open}
      onOpenChange={next => {
        if (next) transferring.current = false
        setOpen(next)
      }}
    >
      <Popover.Trigger
        ref={trigger}
        render={
          // eslint-disable-next-line react-hooks/static-components -- ADR 0243: the role is resolved for this grid.
          <Button variant="ghost">
            <span className={styles.preview}>
              <span className={styles.label}>
                {texts[0] ?? title}
                {texts.length > 1 && (
                  <span className={styles.remaining}>
                    {' · ' + texts.slice(1).join(' · ')}
                  </span>
                )}
              </span>
              <ListIcon width={16} height={16} aria-hidden />
            </span>
          </Button>
        }
        aria-label={[title, previewText].filter(Boolean).join(': ')}
      />
      <ThemePortal primitive={Popover.Portal}>
        <PopupSurface
          className={styles.popup}
          positioner={<Popover.Positioner side="top" align="start" />}
          popup={
            <Popover.Popup
              aria-label={title}
              finalFocus={() =>
                transferring.current ? false : trigger.current
              }
            />
          }
        >
          <PopupPanel title={title}>
            <div
              ref={scroller}
              className={popupStyles.cardsScroll}
              data-popup-scroller=""
            >
              {Array.from(ordered, ([id, item]) => {
                const openSource = item.openSource
                const content = {
                  start: <IndicatorIcon name={item.icon} />,
                  title: item.label,
                  description: item.detail || undefined,
                  wrap: true,
                  className: styles.row,
                }
                const value = indicatorValue(item.value, table.options.locale)
                if (!openSource)
                  return (
                    <PopupNavItem
                      key={id}
                      {...content}
                      reserveArrow={hasSource}
                      value={value}
                    />
                  )
                return (
                  <PopupNavItem
                    key={id}
                    {...content}
                    value={value}
                    onAction={() => {
                      const origin = trigger.current
                      if (!origin) return
                      transferring.current = true
                      setOpen(false)
                      openSource(origin)
                    }}
                  />
                )
              })}
            </div>
          </PopupPanel>
        </PopupSurface>
      </ThemePortal>
    </Popover.Root>
  )
}
