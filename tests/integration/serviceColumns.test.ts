/**
 * Служебные колонки по метке ядра (ADR 0165, SX1, SX2, SX4): метка и сведения колонки,
 * поля записи `ServiceColumn`, `pinSides` — поле колонки.
 * Запуск: npx vitest run --config vitest.node.config.ts serviceColumns
 */
import { describe, expect, it } from 'vitest'

import { ENGLISH_LABELS } from '../../libs/grid/engine/src/localization'
import {
  columnPinning,
  rowActions,
  rowDragging,
  rowExpanding,
  rowSelection,
} from '../../packages/plugins/src/features'
import { pinHeaderAction } from '../../libs/plugins/features/column-pinning/src'
import { injectServiceColumns } from '../../libs/grid/engine/src/assembly/createColumns'
import { toggleExpandedKeyboardAction } from '../../libs/plugins/features/row-expanding/src/keyboardActions'
import { ROW_EXPANDING_COLUMN_ID } from '@quarelle/plugins'
import { hostTable } from './tableHost'

const NAME = { id: 'name', accessorKey: 'name', header: 'Name' }

describe('служебные колонки по метке ядра (ADR 0165)', () => {
  it('controlSized supplies the default width without overwriting an explicit size or the plugin definition', () => {
    const definition = { id: 'flag' }
    const columns = injectServiceColumns(
      [NAME],
      [
        {
          id: 'flag',
          side: 'leading',
          order: 0,
          controlSized: true,
          make: () => definition,
        },
        {
          id: 'small',
          side: 'leading',
          order: 1,
          controlSized: true,
          make: () => ({ id: 'small', size: 24 }),
        },
        {
          id: 'plain',
          side: 'leading',
          order: 2,
          make: () => ({ id: 'plain' }),
        },
      ],
    )
    expect(columns[0]).toMatchObject({ id: 'flag', size: 36 })
    expect(columns[1]).toMatchObject({ id: 'small', size: 24 })
    expect(columns[2]).not.toHaveProperty('size')
    expect(definition).not.toHaveProperty('size')
  })

  it('Enter checks the expansion column owner even when a data column shares its prefix', () => {
    const lookalike = ROW_EXPANDING_COLUMN_ID + '_notes'
    const table = hostTable({
      columns: [{ ...NAME, id: lookalike }],
      plugins: [rowExpanding({ column: 'always' })],
    })
    const visible = (id: string) =>
      toggleExpandedKeyboardAction.visible!({
        column: table.getColumn(id),
        row: { getCanExpand: () => true },
      } as never)
    expect(visible(ROW_EXPANDING_COLUMN_ID)).toBe(true)
    expect(visible(lookalike)).toBe(false)
  })

  it('SX1: getServiceColumn опознаёт служебную колонку по метке ядра; колонка приложения с id, где есть actionColumn, — не служебная', () => {
    const table = hostTable({
      columns: [NAME, { id: 'myactionColumn', accessorKey: 'name' }],
      plugins: [rowSelection()],
    })
    const user = table.getColumn('myactionColumn')!
    expect(user.getServiceColumn()).toBeUndefined()
    const service = table.getAllLeafColumns().find(c => c.getServiceColumn())!
    expect(service.getServiceColumn()).toMatchObject({
      id: service.id,
      pluginId: 'rowSelection',
    })
  })

  it('SX2: подпись, ширину по кнопке и захват места колонка объявляет полями label, controlSized, fill записи ServiceColumn, getServiceColumn их отдаёт; serviceLabel, controlSized в описании и getIsRowActionsColumn нет', () => {
    const table = hostTable({
      columns: [NAME],
      plugins: [
        rowSelection(),
        rowExpanding({ column: 'always' }),
        rowDragging(),
        rowActions({ column: 'always' }),
      ],
    })
    const services = table
      .getAllLeafColumns()
      .filter(column => column.getServiceColumn())
    const info = Object.fromEntries(
      services.map(column => {
        const { pluginId, label, controlSized, fill } =
          column.getServiceColumn()!
        return [
          pluginId,
          { label: label?.(ENGLISH_LABELS), controlSized, fill },
        ]
      }),
    )
    expect(info).toEqual({
      rowSelection: { label: undefined, controlSized: true, fill: undefined },
      rowExpanding: {
        label: 'Expand',
        controlSized: true,
        fill: undefined,
      },
      rowDragging: {
        label: 'Reorder',
        controlSized: undefined,
        fill: undefined,
      },
      rowActions: {
        label: 'Actions',
        controlSized: undefined,
        fill: true,
      },
    })
    for (const column of services) {
      expect('getIsRowActionsColumn' in column).toBe(false)
      expect(Object.keys(column.columnDef)).not.toContain('serviceLabel')
      expect(Object.keys(column.columnDef)).not.toContain('controlSized')
    }
  })

  it('SX4: pinSides в описании колонки ограничивает стороны закрепления в меню и кнопке колонки; meta.pinSides не читается', () => {
    const table = hostTable({
      columns: [
        { ...NAME, pinSides: 'end' },
        { id: 'meta', accessorKey: 'name', meta: { pinSides: 'end' } },
        { id: 'both', accessorKey: 'name' },
      ],
      plugins: [columnPinning()],
    })
    const sidesOf = (id: string) => {
      const header = table
        .getHeaderGroups()[0]!
        .headers.find(item => item.column.id === id)!
      const ctx = header.getContext() as never
      return {
        menu: pinHeaderAction.menuItems!(ctx, ENGLISH_LABELS).map(
          item => item.id,
        ),
        inlineAsMenu: pinHeaderAction.inlineAsMenu!(ctx),
      }
    }
    expect(sidesOf('name')).toEqual({ menu: ['end'], inlineAsMenu: false })
    expect(sidesOf('meta')).toEqual(sidesOf('both'))
    expect(sidesOf('both')).toEqual({
      menu: ['start', 'end'],
      inlineAsMenu: true,
    })
  })
})
