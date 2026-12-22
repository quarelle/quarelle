import { storyPath } from '../../tools/docs/storyPaths.ts'
/** ADR 0468. Внутренние типы кнопок, публичные экспорты и истории Grid UI. */
import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { ENTRY, exportNames, typeProps } from '../architecture/publicTypes'

/** Программа TypeScript публичных типов строится дольше умолчания теста. */
const TYPES_TIMEOUT = 120_000

const BUTTONS = ['ExpandButton', 'ToolbarButton'] as const

const COMMON = [
  'disabled',
  'tooltipWhenDisabled',
  'pending',
  'onClick',
  'data-testid',
]

const OLD = [
  'showOnHover',
  'isVisible',
  'showTooltipWhenDisabled',
  'isPinned',
  'isGrouped',
  'testId',
]

const names = (button: string) =>
  typeProps(
    button === 'ExpandButton'
      ? ENTRY.expandButton
      : button === 'ToolbarButton'
        ? ENTRY.toolbarButton
        : ENTRY.ui,
    `${button}Props`,
  ).map(prop => prop.name)

describe('Производные кнопки кита (ADR 0128)', () => {
  it(
    'DB3: типы производных кнопок сохраняют общий контракт без устаревших экспортов',
    () => {
      const exported = exportNames(ENTRY.ui)
      expect(exported).toContain('DerivedButtonProps')
      expect(exported).not.toContain('CellEditButtonProps')
      expect(exported).not.toContain('CellButton')
      expect(exported).not.toContain('CellButtonProps')
      for (const button of BUTTONS) {
        const props = names(button)
        expect(props, button).toEqual(expect.arrayContaining(COMMON))
        for (const old of OLD) expect(props, button).not.toContain(old)
        expect(props).not.toContain('revealOnHover')
        if (button === 'ExpandButton') {
          expect(props).toContain('expanded')
          for (const key of ['active', 'count', 'activeIcon', 'indicator'])
            expect(props).not.toContain(key)
        }
      }
      for (const name of [
        'ExpandButton',
        'SortButton',
        'PinButton',
        'GroupButton',
        'ToolbarButton',
      ]) {
        expect(exported).not.toContain(name)
        expect(exported).not.toContain(name + 'Props')
      }
    },
    TYPES_TIMEOUT,
  )

  it('DB4: состояния тулбара и раскрытия проверяются в своих сценариях', () => {
    const toolbar = readFileSync(
      storyPath('DataGrid.Panels.Toolbar.stories.tsx'),
      'utf8',
    )
    for (const id of [
      'ToolbarPlayground',
      'ToolbarComposition',
      'ToolbarInitialLoading',
    ]) {
      expect(toolbar).toContain('export const ' + id + ':')
    }
    const tree = readFileSync(
      storyPath('DataGrid.Rows.Expanding.stories.tsx'),
      'utf8',
    )
    expect(tree).toContain('export const ExpandingConfirmed')
    expect(tree).toContain('export const ExpandingLazyChildren')
  })

  it('FB3: у кнопок кита и производных нет пропов errorFlash, failure и failed', () => {
    for (const button of ['IconButton', 'Button', ...BUTTONS]) {
      const props = names(button)
      expect(props, button).not.toContain('failed')
      expect(props, button).not.toContain('failure')
      expect(props, button).not.toContain('errorFlash')
    }
  })
})
