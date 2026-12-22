/**
 * Тип карты компонентов (ADR 0243, DCMP13). Адаптер собирается только из публичных входов
 * пакета; требование проверяет компилятор: лишняя директива `@ts-expect-error` роняет
 * `pnpm run typecheck`.
 * Запуск: pnpm exec vitest run --config vitest.node.config.ts componentsProp
 */
import { forwardRef, type ComponentPropsWithRef, type Ref } from 'react'
import { describe, expect, expectTypeOf, it } from 'vitest'

import { DataGrid, type UiRoleProps } from '@quarelle/core'
import { rowSelection } from '@quarelle/plugins'
import type {
  Checkbox,
  CheckboxProps,
  Switch,
  TextAreaProps,
} from '@quarelle/ui'

const table = null as never

// Адаптер держит ref на своём узле фокуса — `input` — без приведения типа.
const AppCheckbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function AppCheckbox({ checked, label, onCheckedChange }, ref) {
    return (
      <input
        ref={ref}
        type="checkbox"
        aria-label={label}
        checked={checked}
        onChange={event =>
          onCheckedChange?.(event.target.checked, event.nativeEvent)
        }
      />
    )
  },
)
const AppButton = forwardRef<HTMLButtonElement, UiRoleProps['IconButton']>(
  function AppButton({ label, children, onClick }, ref) {
    return (
      <button ref={ref} type="button" aria-label={label} onClick={onClick}>
        {children}
      </button>
    )
  },
)
const AppMenuContent = ({ label }: UiRoleProps['MenuItemContent']) => (
  <span>{label}</span>
)
const InvalidTarget = forwardRef<string, CheckboxProps>(() => null)
/** Адаптер, которому нужен проп, которого роль не передаёт. */
const NeedsTone = (props: { tone: 'brand'; checked: boolean }) => (
  <input type="checkbox" readOnly checked={props.checked} />
)

describe('Тип карты components', () => {
  it('DCMP13: публичные импорты принимают components с ключами ролей в PascalCase, адаптер с ref на свой узел (input, button) без приведения и rowSelection({ components: { HeaderCheckbox } }); произвольный ключ, ошибочный регистр и несовместимые пропы адаптера отклоняются при компиляции', () => {
    const elements = [
      <DataGrid
        table={table}
        components={{
          Checkbox: AppCheckbox,
          IconButton: AppButton,
          MenuItemContent: AppMenuContent,
        }}
      />,
      <DataGrid table={table} components={{}} />,
      <DataGrid table={table} toolbar={() => null} statusBar={() => null} />,
      // @ts-expect-error — панель задаётся через toolbar
      <DataGrid table={table} components={{ Toolbar: () => null }} />,
      // @ts-expect-error — панель задаётся через statusBar
      <DataGrid table={table} components={{ StatusBar: () => null }} />,
      // @ts-expect-error — передайте компонент, а не готовый элемент
      <DataGrid table={table} toolbar={<div />} />,
      // @ts-expect-error — ref должен указывать на HTML-элемент фокуса
      <DataGrid table={table} components={{ Checkbox: InvalidTarget }} />,
      // @ts-expect-error — роли с таким именем нет
      <DataGrid table={table} components={{ Chekbox: AppCheckbox }} />,
      // @ts-expect-error — ключ роли пишется в PascalCase
      <DataGrid table={table} components={{ checkbox: AppCheckbox }} />,
      // @ts-expect-error — адаптеру нужен проп, которого роль Checkbox не передаёт
      <DataGrid table={table} components={{ Checkbox: NeedsTone }} />,
    ]
    const plugins = [
      rowSelection({ components: { HeaderCheckbox: AppCheckbox } }),
      // @ts-expect-error — у rowSelection нет локальной роли Header
      rowSelection({ components: { Header: AppCheckbox } }),
      // @ts-expect-error — локальная роль принимает только адаптер Checkbox
      rowSelection({ components: { HeaderCheckbox: NeedsTone } }),
    ]
    expect(elements).toHaveLength(10)
    expect(plugins).toHaveLength(3)
  })
})

it('RCP1: контракты подмены сохраняют публичные пропсы и типы ref', () => {
  expectTypeOf<UiRoleProps['Checkbox']>().toEqualTypeOf<
    ComponentPropsWithRef<typeof Checkbox>
  >()
  expectTypeOf<UiRoleProps['Switch']>().toEqualTypeOf<
    ComponentPropsWithRef<typeof Switch>
  >()
  expectTypeOf<UiRoleProps['TextArea']>().toEqualTypeOf<
    TextAreaProps & { ref?: Ref<HTMLTextAreaElement> }
  >()
})
