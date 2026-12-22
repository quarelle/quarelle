import { createRef, forwardRef } from 'react'
import { createPortal } from 'react-dom'
import {
  DataGrid,
  useCreateTable,
  useUiComponent,
  type UiRoleProps,
  type UiComponents,
} from '@quarelle/core'
import { render } from 'vitest-browser-react'
import { expect, test, vi } from 'vitest'
import { userEvent } from 'vitest/browser'
import {
  Alert,
  Bubble,
  Button,
  IconButton,
  LoadErrorState,
  Tag,
  Tooltip,
  Skeleton,
  type BubbleProps,
  type ButtonProps,
  type SkeletonProps,
} from '@quarelle/ui'
import { UiComponentsProvider } from '../../../../../libs/grid/rendering/src/controls/components'

function Retry(props: ButtonProps) {
  return <Button {...props} data-retry="" />
}

function Remove(props: UiRoleProps['IconButton']) {
  return <IconButton {...props} data-remove="" />
}

function PluginRoles() {
  const retry = useUiComponent('Button', Button)
  const remove = useUiComponent('IconButton', IconButton)
  return (
    <span
      data-plugin-retry={retry === Retry}
      data-plugin-remove={remove === Remove}
    />
  )
}

test('UIKB16: portal actions and plugin roles change independently and delegate to stock buttons', async () => {
  const portal = document.createElement('div')
  const onRemove = vi.fn()
  const onRetry = vi.fn()
  const tree = (components: UiComponents) => (
    <UiComponentsProvider components={components}>
      {createPortal(
        <>
          <PluginRoles />
          <LoadErrorState
            title="Offline"
            retryLabel="Retry"
            onRetry={onRetry}
          />
          <Tag onRemove={onRemove}>Report</Tag>
        </>,
        portal,
      )}
    </UiComponentsProvider>
  )
  const view = await render(tree({ Button: Retry, IconButton: Remove }))
  expect(
    portal.querySelector('[data-plugin-retry=true][data-plugin-remove=true]'),
  ).toBeTruthy()
  expect(portal.querySelector('[data-retry]')?.textContent).toBe('Retry')
  portal.querySelector<HTMLButtonElement>('[data-retry]')!.click()
  expect(onRetry).toHaveBeenCalledOnce()
  const remove = portal.querySelector<HTMLButtonElement>('[data-remove]')!
  await view.rerender(tree({ IconButton: Remove }))
  expect(portal.querySelector('[data-retry]')).toBeNull()
  expect(portal.querySelector('[data-remove]')).toBe(remove)
  expect(
    portal.querySelector('[data-plugin-retry=false][data-plugin-remove=true]'),
  ).toBeTruthy()
  remove.click()
  expect(onRemove).toHaveBeenCalledOnce()
  await view.rerender(tree({ Button: Retry }))
  expect(portal.querySelector('[data-retry]')).toBeTruthy()
  expect(portal.querySelector('[data-remove]')).toBeNull()
  expect(
    portal.querySelector('[data-plugin-retry=true][data-plugin-remove=false]'),
  ).toBeTruthy()
})

const rows = [{ name: 'Ada' }]
function LoadingGrid({ adapter }: { adapter?: () => React.ReactElement }) {
  const table = useCreateTable({
    columns: [{ id: 'name', accessorKey: 'name', header: 'Name' }],
    data: rows,
    getRowId: row => row.name,
    loading: 'initial',
  })
  return (
    <DataGrid
      table={table}
      height={160}
      components={adapter && { Skeleton: adapter }}
    />
  )
}

function PluginPlaceholder() {
  const Placeholder = useUiComponent('Skeleton', Skeleton)
  // eslint-disable-next-line react-hooks/static-components -- ADR 0243: the plugin renders the registered adapter.
  return <Placeholder />
}

test('UIKB13: Skeleton and plugins share updates across portals and respect nested grid boundaries', async () => {
  const First = () => <span data-first="" />
  const Second = () => <span data-second="" />
  const portal = document.createElement('div')
  const tree = (Adapter: typeof First) => (
    <>
      <Skeleton className="outside" />
      <UiComponentsProvider components={{ Skeleton: Adapter }}>
        <Skeleton />
        {createPortal(
          <>
            <Skeleton />
            <PluginPlaceholder />
          </>,
          portal,
        )}
        <LoadingGrid />
      </UiComponentsProvider>
      <div data-sibling="">
        <LoadingGrid adapter={First} />
      </div>
    </>
  )
  const view = await render(tree(First))
  expect(portal.querySelectorAll('[data-first]')).toHaveLength(2)
  await expect
    .poll(() => view.container.querySelector('[data-sibling] [data-first]'))
    .toBeTruthy()
  await view.rerender(tree(First))
  await view.rerender(tree(Second))
  expect(portal.querySelectorAll('[data-second]')).toHaveLength(2)
  expect(
    view.container.querySelector('[data-sibling] [data-first]'),
  ).toBeTruthy()
  expect(view.container.querySelectorAll('[data-second]')).toHaveLength(1)
  expect(view.container.querySelector('.outside[data-skeleton]')).toBeTruthy()
  await expect
    .poll(() => view.container.querySelector('[data-skeleton]:not(.outside)'))
    .toBeTruthy()
})

test('UIKB9: Skeleton adapters may delegate to the stock component and nested maps take precedence', async () => {
  const Nested = () => <span data-nested="" />
  function Adapter(props: SkeletonProps) {
    if (props.className === 'inner') return <span data-recursion="" />
    return (
      <>
        <Skeleton {...props} className="inner" />
        <UiComponentsProvider components={{ Skeleton: Nested }}>
          <Skeleton />
        </UiComponentsProvider>
      </>
    )
  }
  const view = await render(
    <UiComponentsProvider components={{ Skeleton: Adapter }}>
      <Skeleton shape="circle" width={26} animation={false} />
      <Skeleton shape="rectangle" />
    </UiComponentsProvider>,
  )
  expect(view.container.querySelector('[data-recursion]')).toBeNull()
  expect(view.container.querySelectorAll('[data-nested]')).toHaveLength(2)
  const items = view.container.querySelectorAll<HTMLElement>(
    '.inner[data-skeleton]',
  )
  expect(items).toHaveLength(2)
  expect(items[0]!.style.width).toBe('26px')
  expect(items[0]!.dataset.shape).toBe('circle')
  expect(items[0]!.hasAttribute('data-qrl-skeleton-wave')).toBe(false)
  expect(items[1]!.dataset.shape).toBe('rectangle')
})

test('UIKB19: switching Bubble keeps the live ref and the nested Tooltip surface in its portal', async () => {
  const ref = createRef<HTMLSpanElement>()
  const Surface = forwardRef<HTMLDivElement, UiRoleProps['Tooltip']>(
    function Surface(props, forwarded) {
      return <div {...props} ref={forwarded} data-role-hint="" />
    },
  )
  const Adapter = forwardRef<HTMLSpanElement, BubbleProps>(
    function Adapter(props, forwarded) {
      return (
        <Tooltip title="Unread" delayDuration={0}>
          <span data-count-trigger="">
            <Bubble {...props} ref={forwarded} data-role-count="" />
          </span>
        </Tooltip>
      )
    },
  )
  const tree = (adapted: boolean) => (
    <UiComponentsProvider
      components={{ Bubble: adapted ? Adapter : undefined, Tooltip: Surface }}
    >
      <Bubble ref={ref} max={999}>
        {125}
      </Bubble>
    </UiComponentsProvider>
  )
  const view = await render(tree(false))
  const first = ref.current!
  await view.rerender(tree(true))
  const count = view.container.querySelector<HTMLElement>('[data-role-count]')!
  expect(ref.current).toBe(count)
  expect(count.textContent).toBe('125')
  expect(first.isConnected).toBe(false)
  await userEvent.hover(view.container.querySelector('[data-count-trigger]')!)
  const hint = () => document.querySelector('[data-role-hint]')
  await expect.poll(() => hint()?.textContent).toBe('Unread')
  expect(view.container.contains(hint())).toBe(false)
  await userEvent.keyboard('{Escape}')
  await expect.poll(hint).toBeNull()
  await view.rerender(tree(false))
  expect(ref.current?.isConnected).toBe(true)
  expect(ref.current?.textContent).toBe('125')
  expect(count.isConnected).toBe(false)
})

test('UIKB10: Bubble adapters preserve formatted and exact numbers, dots and refs', async () => {
  const Adapter = forwardRef<HTMLSpanElement, BubbleProps>(
    function Adapter(props, ref) {
      if (props.className === 'inner') return <span data-recursion="" />
      return <Bubble {...props} className="inner" ref={ref} />
    },
  )
  const ref = createRef<HTMLSpanElement>()
  const view = await render(
    <UiComponentsProvider components={{ Bubble: Adapter }}>
      <Bubble ref={ref} max={999}>
        {125}
      </Bubble>
      <Bubble>{125}</Bubble>
      <Bubble size="dot" />
    </UiComponentsProvider>,
  )
  expect(view.container.querySelector('[data-recursion]')).toBeNull()
  const items = view.container.querySelectorAll('.inner')
  expect(items).toHaveLength(3)
  expect(ref.current).toBe(items[0])
  expect(items[0]!.textContent).toBe('125')
  expect(items[1]!.querySelectorAll('[aria-hidden=true]')).toHaveLength(1)
  expect(items[1]!.querySelector('[aria-hidden=true]')?.textContent).toBe('99+')
  expect(items[2]!.textContent).toBe('')
})

test('UIKB11: Alert delegation keeps one named group, one timer and the nested IconButton adapter', async () => {
  const close = vi.fn()
  const hide = vi.fn()
  function Adapter(props: UiRoleProps['Alert']) {
    if (props.title === 'Saved!') return <span data-recursion="" />
    return <Alert {...props} title="Saved!" />
  }
  const Close = ({ label, onClick }: UiRoleProps['IconButton']) => (
    <button data-close="" onClick={onClick}>
      {label}
    </button>
  )
  const view = await render(
    <UiComponentsProvider components={{ Alert: Adapter, IconButton: Close }}>
      <Alert
        title="Saved"
        hideAfter={300}
        onHide={hide}
        dismiss={{ label: 'Dismiss', onClick: close }}
      />
    </UiComponentsProvider>,
  )
  const root = view.container
  expect(root.querySelector('[data-recursion]')).toBeNull()
  expect(root.querySelectorAll('[role=group]')).toHaveLength(1)
  const id = root
    .querySelector('[role=group]')!
    .getAttribute('aria-labelledby')!
  expect(document.getElementById(id)?.textContent).toBe('Saved!')
  expect(root.querySelector('[titleid]')).toBeNull()
  expect(root.querySelectorAll('[data-alert-text]')).toHaveLength(1)
  const button = root.querySelector<HTMLButtonElement>('[data-close]')!
  button.focus()
  await userEvent.keyboard('{Enter}')
  expect(close).toHaveBeenCalledOnce()
  await new Promise(resolve => setTimeout(resolve, 350))
  expect(hide).not.toHaveBeenCalled()
  button.blur()
  await expect.poll(() => hide.mock.calls.length).toBe(1)
})

test('UIKB33: delegated alerts use the nearest grid and leave siblings independent', async () => {
  const Outer = (props: UiRoleProps['Alert']) => (
    <Alert {...props} title="Outer" />
  )
  const Inner = (props: UiRoleProps['Alert']) => (
    <Alert {...props} title="Inner" />
  )
  const { container } = await render(
    <>
      <UiComponentsProvider components={{ Alert: Outer }}>
        <Alert title="Before" />
        <UiComponentsProvider components={{ Alert: Inner }}>
          <Alert title="Nested" />
        </UiComponentsProvider>
        <Alert title="After" />
      </UiComponentsProvider>
      <Alert title="Standalone" />
    </>,
  )
  expect(
    Array.from(
      container.querySelectorAll('[role=group]'),
      group =>
        document.getElementById(group.getAttribute('aria-labelledby')!)
          ?.textContent,
    ),
  ).toEqual(['Outer', 'Inner', 'Outer', 'Standalone'])
})
