import { createRef } from 'react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Checkbox, Switch, Form, RadioGroup } from '@quarelle/ui'
import '../../../../../libs/ui/theme/src/theme.css'

const form = () => document.querySelector('form')!
const values = () => new FormData(form()).getAll('notify')
const control = (role = 'switch') =>
  document.querySelector<HTMLElement>('[role="' + role + '"]')!

test('CHCT1: render, state, refs and native handlers compose with choice props', async () => {
  const root = createRef<HTMLElement>()
  const input = createRef<HTMLInputElement>()
  await render(
    <Switch
      ref={root}
      inputRef={input}
      defaultChecked
      className={state => (state.checked ? 'active' : undefined)}
      style={state => ({ opacity: state.disabled ? 0.5 : 1 })}
      render={(props, state) => <span {...props} data-active={state.checked} />}
      onClick={event => event.preventBaseUIHandler()}
    />,
  )
  expect(root.current?.classList.contains('active')).toBe(true)
  expect(root.current?.dataset.active).toBe('true')
  expect(input.current?.checked).toBe(true)
})

test.each([false, true])(
  'CHCT2: cancel preserves choice and form data (controlled %s)',
  async controlled => {
    let reject = true
    const attempts: (boolean | number)[] = []
    await render(
      <Form>
        <Switch
          checked={controlled ? false : undefined}
          name="notify"
          value="yes"
          uncheckedValue="no"
          onCheckedChange={(next, details) => {
            attempts.push(next)
            if (reject) details.cancel()
            expect(details.isCanceled).toBe(reject)
          }}
        >
          Notify
        </Switch>
        <RadioGroup<number>
          aria-label="Mode"
          name="mode"
          getFormValue={String}
          value={controlled ? 1 : undefined}
          defaultValue={controlled ? undefined : 1}
          onValueChange={(next, details) => {
            attempts.push(next)
            if (reject) details.cancel()
            expect(details.isCanceled).toBe(reject)
          }}
        >
          {Item => (
            <>
              <Item value={1}>One</Item>
              <Item value={2}>Two</Item>
            </>
          )}
        </RadioGroup>
      </Form>,
    )
    const second = document.querySelectorAll<HTMLElement>('[role="radio"]')[1]!
    const verify = (changed: boolean) => {
      expect(control().getAttribute('aria-checked')).toBe(String(changed))
      expect(second.getAttribute('aria-checked')).toBe(String(changed))
      expect(values()).toEqual([changed ? 'yes' : 'no'])
      expect(new FormData(form()).getAll('mode')).toEqual([changed ? '2' : '1'])
    }
    control().focus()
    await userEvent.keyboard(' ')
    await userEvent.click(second)
    expect(attempts).toEqual([true, 2])
    verify(false)
    reject = false
    await userEvent.click(control())
    await userEvent.click(second)
    expect(attempts).toEqual([true, 2, true, 2])
    verify(!controlled)
  },
)

test.each([true, false])(
  'controlled choices survive reset and the first press (%s)',
  async checked => {
    const box = vi.fn(),
      toggle = vi.fn()
    const tree = (value: boolean) => (
      <Form>
        <Checkbox checked={value} onCheckedChange={box}>
          Save
        </Checkbox>
        <Switch
          checked={value}
          name="notify"
          value="yes"
          uncheckedValue="no"
          onCheckedChange={toggle}
        >
          Notify
        </Switch>
      </Form>
    )
    const view = await render(tree(!checked))
    await view.rerender(tree(checked))
    form().reset()
    expect(values()).toEqual([checked ? 'yes' : 'no'])
    await userEvent.click(control('checkbox'))
    control().focus()
    await userEvent.keyboard(' ')
    for (const handler of [box, toggle]) {
      expect(handler).toHaveBeenCalledTimes(1)
      expect(handler.mock.calls[0]![0]).toBe(!checked)
    }
  },
)

test.each([true, false])(
  'uncontrolled Switch resets FormData immediately (%s)',
  async initial => {
    const change = vi.fn()
    await render(
      <>
        <form id="owner">
          <button type="reset">Reset</button>
        </form>
        <Switch
          form="owner"
          defaultChecked={initial}
          name="notify"
          value="yes"
          uncheckedValue="no"
          onCheckedChange={change}
        >
          Notify
        </Switch>
      </>,
    )
    await userEvent.click(control())
    expect(values()).toEqual([initial ? 'no' : 'yes'])
    form().addEventListener('reset', e => e.preventDefault(), { once: true })
    await userEvent.click(document.querySelector('button')!)
    expect(values()).toEqual([initial ? 'no' : 'yes'])
    form().reset()
    expect(values()).toEqual([initial ? 'yes' : 'no'])
    await expect
      .poll(() => control().getAttribute('aria-checked'))
      .toBe(String(initial))
    expect(change).toHaveBeenCalledTimes(1)
    await userEvent.click(control())
    expect(change).toHaveBeenCalledTimes(2)
    expect(values()).toEqual([initial ? 'no' : 'yes'])
  },
)

test('caption and tooltip changes retain the node, focus and switch state', async () => {
  for (const role of ['switch', 'checkbox']) {
    const tree = (caption?: string, tooltip?: string) =>
      role === 'switch' ? (
        <Switch
          aria-label="Notify"
          className={state => (state.checked ? 'enabled' : 'off')}
        >
          {caption}
        </Switch>
      ) : (
        <Checkbox label="Notify" checked tooltip={tooltip}>
          {caption}
        </Checkbox>
      )
    const view = await render(tree('Notify'))
    const node = control(role)
    if (role === 'switch') {
      expect(node.classList.contains('off')).toBe(true)
      await userEvent.click(node)
    }
    node.focus()
    for (const text of ['Hint', undefined]) {
      await view.rerender(tree(undefined, text))
      await view.rerender(tree('Notify', text))
      expect(control(role)).toBe(node)
      expect(document.activeElement).toBe(node)
      expect(node.getAttribute('aria-checked')).toBe('true')
      if (role === 'switch')
        expect(node.classList.contains('enabled')).toBe(true)
    }
    await view.unmount()
  }
})

test('read-only Checkbox exposes its image ref without entering the tab order', async () => {
  const ref = createRef<HTMLElement>()
  const tree = (readOnly: boolean) => (
    <Checkbox checked readOnly={readOnly} ref={ref}>
      Saved
    </Checkbox>
  )
  const view = await render(tree(false))
  expect(ref.current).toBe(control('checkbox'))
  await view.rerender(tree(true))
  expect(ref.current).toBe(control('img'))
  expect(ref.current!.tabIndex).toBe(-1)
  await view.unmount()
  expect(ref.current).toBeNull()
})

test('Form explains required Switch, preserves descriptions and clears errors', async () => {
  const submit = vi.fn()
  const tree = (locked: boolean) => (
    <Form
      onSubmit={e => {
        e.preventDefault()
        submit()
      }}
    >
      <span id="hint">Required</span>
      <Switch lang="ru" required readOnly={locked} aria-describedby="hint">
        Notify
      </Switch>
      <button>Send</button>
    </Form>
  )
  const view = await render(tree(true))
  form().requestSubmit()
  await expect
    .poll(() => control('alert')?.textContent)
    .toContain('только для чтения')
  expect(document.activeElement).toBe(control())
  expect(control().getAttribute('aria-invalid')).toBe('true')
  expect(control().getAttribute('aria-describedby')).toBe(
    'hint ' + control('alert').id,
  )
  expect(submit).not.toHaveBeenCalled()
  await view.rerender(tree(false))
  expect(control('alert').textContent).toContain('Включите')
  form().reset()
  await expect.poll(() => control('alert')).toBeNull()
  await userEvent.click(document.querySelector('button')!)
  expect(control('alert')).toBeTruthy()
  await userEvent.click(control())
  expect(control('alert')).toBeNull()
  expect(control().getAttribute('aria-describedby')).toBe('hint')
  form().requestSubmit()
  expect(submit).toHaveBeenCalledTimes(1)
})
