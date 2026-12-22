import { describe, expect, it } from 'vitest'

import { shardPlan } from '../../tools/testing/shardPlan'

describe('План шардов CI', () => {
  it('порядок обхода файлов не влияет на владельца, каждое имя встречается один раз', () => {
    const ids = ['d', 'a', 'c', 'e', 'b', 'f', 'g']
    const plan = shardPlan(ids, {}, 4)
    expect(plan).toEqual(shardPlan([...ids].reverse(), {}, 4))
    expect([...plan.keys()].sort()).toEqual([...ids].sort())
    expect([...plan.values()]).toEqual([1, 2, 3, 4, 1, 2, 3])
  })

  it('длинные сценарии разделены, короткие дополняют самую свободную часть', () => {
    const weights = { a: 10, b: 9, c: 8, d: 7, e: 3, f: 2, g: 1 }
    const plan = shardPlan(Object.keys(weights), weights, 4)
    const loads = [0, 0, 0, 0]
    for (const [id, ms] of Object.entries(weights))
      loads[plan.get(id)! - 1]! += ms
    expect(loads).toEqual([10, 10, 10, 10])
  })

  it('прошлая статистика не определяет состав тестов', () => {
    const weights = { old: 10000, a: 1, b: 3, c: 6, d: -1 }
    const plan = shardPlan(['a', 'b', 'c', 'd', 'new'], weights, 2)
    expect([...plan.keys()]).toEqual(['c', 'b', 'd', 'new', 'a'])
    expect(shardPlan([], weights, 4).size).toBe(0)
    expect(() => shardPlan(['a', 'a'], weights, 4)).toThrow(
      'Duplicate shard key',
    )
  })
})
