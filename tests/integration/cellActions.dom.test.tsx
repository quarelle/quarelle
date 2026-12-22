// @vitest-environment happy-dom
/**
 * Ожидание и итог действия на ячейке (ADR 0176; AC1, AC3, AC4): `table.runCellAction`
 * ставит ожидание на цель и снимает итогом, отказ — вспышкой и объявлением, хук
 * `useCellPending` перерисовывает только свою ячейку.
 * Запуск: npx vitest run --config vitest.node.config.ts cellActions
 */
import { act, createElement, memo, useState } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'

import { registerAnnouncer } from '../../libs/grid/engine/src/accessibility/announcer'
import { readFlashes } from '../../libs/grid/engine/src/flashes/flashFeature'
import { readActionStatus } from '../../libs/grid/engine/src/actions/headerActions/actionStatusSlice'
import { cellPendingOf } from '../../libs/grid/engine/src/actions/headerActions/actionStatus'
import { cellHighlightKey } from '../../libs/grid/engine/src/highlights/highlightFeature'
import { ENGLISH_LABELS } from '../../libs/grid/labels/src'
import { useCreateTable } from '../../libs/grid/engine/src/assembly/useCreateTable'
import { useCellPending, useCellFailure } from '@quarelle/core'

;(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true

const ROWS = ['r1', 'r2'].map(id => ({ id, a: id, b: id }))
const columns = ['a', 'b'].map(id => ({ id, accessorKey: id }))

let captured: any
let root: Root | undefined
const renders: Record<string, number> = {}
const pendingSeen: Record<string, unknown> = {}

afterEach(() => {
  act(() => root?.unmount())
  root = undefined
  captured = undefined
  for (const key of Object.keys(renders)) delete renders[key]
})

// Хост перерисовывается с таблицей: свой рендер у пробы — только от её подписки.
const failuresSeen: Record<string, string | undefined> = {}
const Probe = memo(({ table, rowId }: { table: unknown; rowId: string }) => {
  const pending = useCellPending(table, rowId, 'a')
  failuresSeen[rowId] = useCellFailure(table, rowId, 'a')?.reason
  renders[rowId] = (renders[rowId] ?? 0) + 1
  pendingSeen[rowId] = pending
  return null
})

const Host = () => {
  captured = useCreateTable({
    columns: columns as never,
    data: ROWS,
    getRowId: (row: { id: string }) => row.id,
    plugins: [],
  } as never)
  // Таблица первого рендера: тот же store, проба не получает новых пропсов.
  const [table] = useState(captured)
  return createElement(
    'div',
    null,
    createElement(Probe, { table, rowId: 'r1' }),
    createElement(Probe, { table, rowId: 'r2' }),
  )
}

const mount = () => {
  root = createRoot(document.createElement('div'))
  act(() => root!.render(createElement(Host)))
}

const deferred = () => {
  let resolve!: (value: string) => void
  let reject!: (error: Error) => void
  const promise = new Promise<string>((ok, fail) => {
    resolve = ok
    reject = fail
  })
  return { promise, resolve, reject }
}

const pendingOf = (rowId: string, columnId = 'a') =>
  cellPendingOf(captured, readActionStatus(captured), rowId, columnId)
const flashOf = (rowId: string, columnId = 'a') =>
  readFlashes(captured)[cellHighlightKey(rowId, columnId)]?.outcome

const said: string[] = []
const listen = () => {
  said.length = 0
  registerAnnouncer(captured, {
    say: message => said.push(message),
    labels: ENGLISH_LABELS,
  })
}

describe('runCellAction (ADR 0176)', () => {
  it('keeps the newest failure when the earlier request succeeds last', async () => {
    mount()
    listen()
    const first = deferred()
    const last = deferred()
    const target = { cell: ['r1', 'a'] }
    act(() => {
      captured.runCellAction(target, () => first.promise, {
        flashOnSuccess: true,
        label: 'Old',
      })
      captured.runCellAction(target, () => last.promise, {
        indicator: 'control',
      })
    })
    expect(pendingSeen.r1).toBe('control')
    await act(async () => {
      last.reject(new Error('New'))
      await last.promise.catch(() => {})
    })
    expect(pendingSeen.r1).toBeUndefined()
    const announcements = said.length
    await act(async () => {
      first.resolve('old')
      await first.promise
    })
    expect(failuresSeen.r1).toBe('New')
    expect(said).toHaveLength(announcements)
    expect(flashOf('r1')).toBe('reverted')
  })

  it('retains the untouched target of an older batch after synchronous success', async () => {
    mount()
    const first = deferred()
    const target = { cell: ['r1', 'a'] }
    act(() => {
      captured.runCellAction(
        [target, { cell: ['r2', 'a'] }],
        () => first.promise,
      )
    })
    expect(pendingSeen.r1).toBe('cell')
    act(() => {
      captured.runCellAction(target, () => 7)
    })
    expect(pendingSeen.r1).toBeUndefined()
    expect(pendingSeen.r2).toBe('cell')
    await act(async () => {
      first.reject(new Error('Old'))
      await first.promise.catch(() => {})
    })
    expect(failuresSeen.r1).toBeUndefined()
    expect(failuresSeen.r2).toBe('Old')
    expect(readActionStatus(captured)).toEqual({})
  })

  it('finds custom keys by cell, replaces the previous entry and clears on success', async () => {
    mount()
    const target = { cell: ['r1', 'a'] }
    const report = (key: string) =>
      act(() => {
        captured.reportFailure({ key, target, reason: key })
      })
    report('custom')
    expect(failuresSeen.r1).toBe('custom')
    expect(failuresSeen.r2).toBeUndefined()
    report('replacement')
    expect(captured.getFailures()).toHaveLength(1)
    expect(failuresSeen.r1).toBe('replacement')
    act(() => captured.resolveFailure('replacement'))
    expect(failuresSeen.r1).toBeUndefined()
    report('custom')
    act(() => {
      captured.runCellAction(target, () => 7, { flashOnSuccess: true })
    })
    expect(captured.getFailures()).toEqual([])
    expect(flashOf('r1')).toBe('accepted')
    report('custom')
    await act(async () => {
      await captured.runCellAction(target, () => Promise.resolve(7))
    })
    expect(failuresSeen.r1).toBeUndefined()
    expect(captured.getFailures()).toEqual([])
  })

  it('aborts only matching ids, settles immediately and ignores late replies', async () => {
    mount()
    listen()
    const first = deferred()
    const other = deferred()
    const signals: AbortSignal[] = []
    let cancelled!: Promise<string>
    let remaining!: Promise<string>
    act(() => {
      cancelled = captured.runCellAction(
        { cell: ['r1', 'a'] },
        ({ signal }: { signal: AbortSignal }) => {
          signals.push(signal)
          return first.promise
        },
        { id: 'save-1', label: 'Save' },
      )
      remaining = captured.runCellAction(
        { cell: ['r2', 'a'] },
        ({ signal }: { signal: AbortSignal }) => {
          signals.push(signal)
          return other.promise
        },
        { id: 'save-2' },
      )
      captured.cancelPending({ kind: 'cellEdit' })
      captured.cancelPending({ kind: 'cellAction', id: 'save-1' })
      captured.cancelPending({ kind: 'cellAction', id: 'save-1' })
    })
    expect(signals.map(signal => signal.aborted)).toEqual([true, false])
    expect(pendingSeen.r1).toBeUndefined()
    expect(pendingSeen.r2).toBe('cell')
    await expect(cancelled).rejects.toMatchObject({ name: 'AbortError' })
    expect(said).toHaveLength(1)
    act(() => captured.cancelPending())
    await expect(remaining).rejects.toMatchObject({ name: 'AbortError' })
    expect(signals[1]?.aborted).toBe(true)
    const notices = said.length
    await act(async () => {
      first.reject(new Error('late'))
      other.resolve('late')
      await Promise.allSettled([first.promise, other.promise])
    })
    expect(said).toHaveLength(notices)
    expect(captured.getFailures()).toEqual([])
    expect(readActionStatus(captured)).toEqual({})
    expect(flashOf('r1')).toBeUndefined()
  })

  it('retries a thrown error with fresh signals and preserves the failure after cancellation', async () => {
    mount()
    const signals: AbortSignal[] = []
    const save = deferred()
    const run = ({ signal }: { signal: AbortSignal }) => {
      signals.push(signal)
      if (signals.length === 1) throw new Error('Rejected')
      return signals.length === 2 ? save.promise : 'ok'
    }
    await act(async () => {
      await expect(
        captured.runCellAction({ cell: ['r1', 'a'] }, run, {
          retry: true,
          id: 'save',
        }),
      ).rejects.toThrow('Rejected')
    })
    const failure = captured.getFailures()[0]
    expect(failure.reason).toBe('Rejected')
    await act(async () => {
      const retried = failure.retry()
      captured.cancelPending({ kind: 'cellAction', id: 'save' })
      await expect(retried).rejects.toMatchObject({ name: 'AbortError' })
    })
    expect(captured.getFailures()[0]).toBe(failure)
    await act(async () => {
      await expect(failure.retry()).resolves.toBe('ok')
    })
    expect(new Set(signals).size).toBe(3)
    expect(signals.map(signal => signal.aborted)).toEqual([false, true, false])
    expect(captured.getFailures()).toEqual([])
  })

  it('drops pending work silently on unmount', async () => {
    mount()
    listen()
    const save = deferred()
    let result!: Promise<string>
    let observed!: AbortSignal
    act(() => {
      result = captured.runCellAction(
        { row: 'r1' },
        ({ signal }: { signal: AbortSignal }) => {
          observed = signal
          return save.promise
        },
      )
    })
    act(() => root!.unmount())
    root = undefined
    expect(observed.aborted).toBe(true)
    await expect(result).rejects.toMatchObject({ name: 'AbortError' })
    save.reject(new Error('late'))
    await save.promise.catch(() => {})
    expect(said).toEqual([])
    expect(captured.getFailures()).toEqual([])
  })

  it('AC1: table.runCellAction(target, run, options) — пока промис ждёт, ячейки цели несут ожидание; итог снимает его; вызов возвращает результат операции', async () => {
    mount()
    const save = deferred()
    let tracked!: Promise<string>
    act(() => {
      tracked = captured.runCellAction(
        { cell: ['r1', 'a'] },
        () => save.promise,
      )
    })
    expect(pendingOf('r1')).toBe('wave')
    expect(pendingOf('r1', 'b')).toBeUndefined()
    expect(pendingOf('r2')).toBeUndefined()

    // `indicator: 'control'` — ожидание без волны.
    const control = deferred()
    act(() => {
      captured.runCellAction({ row: 'r2' }, () => control.promise, {
        indicator: 'control',
      })
    })
    expect(pendingOf('r2')).toBe('busy')
    expect(pendingOf('r2', 'b')).toBe('busy')

    await act(async () => {
      save.resolve('saved')
      await tracked
    })
    await expect(tracked).resolves.toBe('saved')
    expect(pendingOf('r1')).toBeUndefined()
    expect(pendingOf('r2')).toBe('busy')

    await act(async () => {
      control.resolve('ok')
      await control.promise
    })
    expect(pendingOf('r2')).toBeUndefined()
    expect(readActionStatus(captured) ?? {}).toEqual({})

    // Не промис — без ожидания, вызов отдаёт промис значения.
    let plain!: Promise<number>
    act(() => {
      plain = captured.runCellAction({ cell: ['r1', 'a'] }, () => 7)
    })
    expect(pendingOf('r1')).toBeUndefined()
    await expect(plain).resolves.toBe(7)
  })

  it('AC3: отказ — вспышка reverted на цели и объявление с именем label и причиной; успех без вспышки, flashOnSuccess — вспышка accepted', async () => {
    mount()
    listen()
    const refused = deferred()
    let tracked!: Promise<string>
    act(() => {
      tracked = captured.runCellAction(
        { cell: ['r1', 'a'] },
        () => refused.promise,
        {
          label: 'Publish',
        },
      )
    })
    await act(async () => {
      refused.reject(new Error('Server down'))
      await tracked.catch(() => {})
    })
    await expect(tracked).rejects.toThrow('Server down')
    expect(flashOf('r1')).toBe('reverted')
    expect(said).toContain(
      ENGLISH_LABELS.announceActionFailed('Publish', 'Server down'),
    )

    // Успех без `flashOnSuccess` — без вспышки.
    const quiet = deferred()
    await act(async () => {
      const done = captured.runCellAction(
        { cell: ['r2', 'a'] },
        () => quiet.promise,
      )
      quiet.resolve('ok')
      await done
    })
    expect(flashOf('r2')).toBeUndefined()

    const loud = deferred()
    await act(async () => {
      const done = captured.runCellAction(
        { cell: ['r2', 'b'] },
        () => loud.promise,
        {
          flashOnSuccess: true,
          label: 'Publish',
        },
      )
      loud.resolve('ok')
      await done
    })
    expect(flashOf('r2', 'b')).toBe('accepted')
    expect(said).toContain(ENGLISH_LABELS.announceActionDone('Publish'))
  })

  it('AC4: useCellPending(table, rowId, columnId) отдаёт ожидание ячейки и перерисовывает только её', async () => {
    mount()
    const r2Before = renders.r2!
    const save = deferred()
    act(() => {
      captured.runCellAction({ cell: ['r1', 'a'] }, () => save.promise, {
        indicator: 'control',
      })
    })
    expect(pendingSeen.r1).toBe('control')
    expect(pendingSeen.r2).toBeUndefined()
    expect(renders.r2).toBe(r2Before)
    await act(async () => {
      save.resolve('ok')
      await save.promise
    })
    expect(pendingSeen.r1).toBeUndefined()
    expect(renders.r2).toBe(r2Before)
  })
})
