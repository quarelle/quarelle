/** Only costs come from history. Membership always comes from the current suite. */
export function shardPlan(
  ids: string[],
  weights: Record<string, number>,
  count: number,
) {
  const measured = ids
    .map(id => weights[id])
    .filter(
      (n): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0,
    )
    .sort((a, b) => a - b)
  const fallback = measured[Math.floor(measured.length / 2)] ?? 1
  const queue = ids.map(id => {
    const ms = weights[id]
    return { id, cost: ms && Number.isFinite(ms) && ms > 0 ? ms : fallback }
  })
  queue.sort(
    (a, b) => b.cost - a.cost || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  )
  const loads = Array<number>(count).fill(0)
  const owners = new Map<string, number>()
  for (const { id, cost } of queue) {
    if (owners.has(id)) throw new Error('Duplicate shard key: ' + id)
    const index = loads.indexOf(Math.min(...loads))
    owners.set(id, index + 1)
    loads[index]! += cost
  }
  return owners
}
