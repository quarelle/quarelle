import { usePopupScroller } from '../../../../ui/popup/src/scroll/useScrollFade'
import { ThemePortal } from '../../../../ui/theme/src/portalContainer'
/**
 * Панель настроек экспорта на Base UI Popover (ADR 0044, §3, EX6–EX9; ADR 0074): быстрые
 * наборы, формат сегментами, оси пунктами меню и «Выгрузить». Грузится отдельным чанком; открытием управляет
 * эагерная кнопка. `Escape` и клик снаружи закрывают панель, фокус — на кнопку.
 */
import { useUiComponent } from '../../../../grid/rendering/src/controls/components'
import { useExportPanelModel } from './panelModel'
import { type ReactNode, useId, useRef } from 'react'

import { Popover } from '@base-ui/react/popover'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import {
  Check,
  Columns3,
  Download,
  Eye,
  FileText,
  ListFilter,
  Rows3,
  SquareCheck,
} from 'lucide-react'

import type { Table } from '../../../../grid/types/src'
import { Button as BuiltinButton } from '../../../../ui/button/src'
import {
  type IconComponent,
  type GridIcons,
  useIconOverrides,
} from '../../../../grid/rendering/src/icons'
import { PopupGroup } from '../../../../ui/popup/src/items/PopupGroup'
import {
  PopupItem,
  PopupItemMark,
} from '../../../../ui/popup/src/items/PopupItem'
import { PopupFooter } from '../../../../ui/popup/src/panel/PopupPanel'
import { PopupSurface } from '../../../../ui/popup/src/surface/PopupSurface'
import { Segments } from '../../../../ui/segments/src/Segments'
import { ToolbarButton } from '../../../../grid/rendering/src/controls/ToolbarButton'

import type { Choice, ExportAxes } from '../../data-export-model/src/settings'
import type { ExportSettings } from '../../data-export-model/src/types'

import styles from './ExportPanel.module.css'
import { useFinalFocus } from '../../../../ui/popup/src/surface/finalFocus'

export interface ExportPanelProps {
  table: Table<any, any>
  axes: ExportAxes
  busy: boolean
  /** Клиентская выгрузка асинхронным форматом: блик и блокировка кнопки. */
  pending: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  onRun: (settings: ExportSettings, isServer: boolean) => void
}

interface GroupProps {
  label: string
  choices: (Choice<string> & { label: string })[]
  value: string
  onChange: (value: string) => void
  /** Линия над группой — у всех, кроме первой. */
  divided: boolean
}

/** Ось «Формат» — сегментами: вариантов немного и подписи короткие (ADR 0074, EP1). */
const FormatGroup = ({
  label,
  choices,
  value,
  onChange,
  divided,
}: GroupProps) => {
  const labelId = useId()
  return (
    <PopupGroup
      divided={divided}
      label={label}
      labelRender={<span id={labelId} />}
      data-testid="export-axis-format"
    >
      <Segments
        value={value}
        options={choices.map(choice => ({
          value: choice.value,
          label: choice.label,
          disabled: choice.disabled,
        }))}
        onValueChange={onChange}
        aria-labelledby={labelId}
        className={styles.segments}
      />
    </PopupGroup>
  )
}

/**
 * Ось пунктами, как в меню действий: иконка, подпись, галочка справа (ADR 0074, EP2).
 * Логика — радиогруппа: выбран один, стрелки переводят выбор.
 */
const AxisGroup = ({
  label,
  choices,
  value,
  iconOf,
  onChange,
  testId,
  divided,
}: GroupProps & { iconOf: (value: string) => ReactNode; testId: string }) => {
  const labelId = useId()
  return (
    <PopupGroup
      divided={divided}
      label={label}
      labelRender={<span id={labelId} />}
      data-testid={testId}
    >
      <RadioGroup
        value={value}
        onValueChange={next => onChange(String(next))}
        aria-labelledby={labelId}
        className={styles.items}
      >
        {choices.map(choice => (
          <PopupItem
            key={choice.value}
            wrap
            render={
              <Radio.Root value={choice.value} disabled={choice.disabled} />
            }
            className={styles.item}
            data-value={choice.value}
            icon={iconOf(choice.value)}
            label={choice.label}
            end={
              <PopupItemMark>
                <Radio.Indicator className={styles.check} keepMounted>
                  <Check width={14} height={14} />
                </Radio.Indicator>
              </PopupItemMark>
            }
          />
        ))}
      </RadioGroup>
    </PopupGroup>
  )
}

const ROW_ICONS: Record<
  ExportSettings['rows'],
  (icons: Partial<GridIcons>) => IconComponent
> = {
  all: icons => icons.exportRowsAll ?? Rows3,
  view: icons => icons.exportRowsView ?? ListFilter,
  page: icons => icons.exportRowsPage ?? FileText,
  selected: icons => icons.exportRowsSelected ?? SquareCheck,
}

export const ExportPanel = ({
  table,
  axes,
  busy,
  pending,
  open,
  onOpenChange,
  onRun,
}: ExportPanelProps) => {
  const Button = useUiComponent('Button', BuiltinButton)
  const icons = useIconOverrides()
  const DownloadIcon = icons.download ?? Download
  const triggerRef = useRef<HTMLButtonElement>(null)
  const { popupRef, finalFocus } = useFinalFocus(triggerRef)
  const model = useExportPanelModel(table, axes)
  const scroller = usePopupScroller()
  if (!model) return null
  const { labels, settings, choose, isServer, presets } = model
  const hasPresets = presets.length > 0
  const hasFormat = model.formats.length > 1

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <ToolbarButton
        ref={triggerRef}
        label={labels.export}
        icon={<DownloadIcon width={16} height={16} />}
        pending={pending}
        aria-busy={busy || undefined}
        data-testid="export-button"
        render={<Popover.Trigger />}
      />
      <ThemePortal primitive={Popover.Portal}>
        <PopupSurface
          positioner={<Popover.Positioner side="bottom" align="end" />}
          popup={
            <Popover.Popup
              aria-label={labels.export}
              ref={popupRef}
              finalFocus={finalFocus}
              data-testid="export-panel"
            />
          }
          className={styles.popup}
        >
          <div {...scroller}>
            {hasPresets && (
              <PopupGroup
                role="group"
                aria-label={labels.exportPresets}
                label={labels.exportPresets}
                labelRender={<span aria-hidden />}
              >
                {presets.map(preset => (
                  <PopupItem
                    key={preset.id}
                    wrap
                    render={<button type="button" />}
                    className={styles.item}
                    data-testid={`export-preset-${preset.id}`}
                    onClick={() => model.choosePreset(preset.id)}
                    label={preset.label}
                  />
                ))}
              </PopupGroup>
            )}
            {hasFormat && (
              <FormatGroup
                divided={hasPresets}
                label={labels.exportFormat}
                choices={model.formats}
                value={settings.format}
                onChange={format => choose({ ...settings, format })}
              />
            )}
            <AxisGroup
              divided={hasPresets || hasFormat}
              label={labels.exportRows}
              testId="export-axis-rows"
              choices={model.rows}
              value={settings.rows}
              iconOf={value => {
                const Icon = ROW_ICONS[value as ExportSettings['rows']](icons)
                return <Icon width={16} height={16} />
              }}
              onChange={rows =>
                choose({ ...settings, rows: rows as ExportSettings['rows'] })
              }
            />
            <AxisGroup
              divided
              label={labels.exportColumns}
              testId="export-axis-columns"
              choices={model.columns}
              value={settings.columns}
              iconOf={value => {
                const Icon =
                  value === 'all'
                    ? (icons.exportColumnsAll ?? Columns3)
                    : (icons.exportColumnsVisible ?? Eye)
                return <Icon width={16} height={16} />
              }}
              onChange={columns =>
                choose({
                  ...settings,
                  columns: columns as ExportSettings['columns'],
                })
              }
            />
          </div>
          <PopupFooter>
            {/* eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра. */}
            <Button
              variant="ghost"
              disabled={busy && isServer}
              data-testid="export-run"
              onClick={() => {
                onRun(settings, isServer)
                onOpenChange(false)
              }}
            >
              {labels.exportRun}
            </Button>
          </PopupFooter>
        </PopupSurface>
      </ThemePortal>
    </Popover.Root>
  )
}
