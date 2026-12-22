import { defineLabels } from '../../libs/grid/engine/src/localization'
import { expect, it } from 'vitest'
import { definePlugin } from '../../libs/grid/engine/src/extensions/definePlugin'
import { foldEntries } from '../../libs/grid/engine/src/assembly/features'
import {
  orderedSummary,
  summaryPreview,
} from '../../libs/plugins/features/status-summary/src/preview'
import type { StatusIndicator } from '../../libs/grid/engine/src/panels/statusIndicators'

it('VW21: a product plugin contributes a localized indicator with its own optional source', () => {
  const review = defineLabels<{ title: string }>()(
    'productReview',
    { title: 'Review' },
    {},
  )
  const indicator: StatusIndicator = {
    id: 'review',
    slices: ['review'],
    read: (_table, labels) => ({ label: review(labels).title, value: 1 }),
  }
  const entry = definePlugin()({
    id: 'productReview',
    labels: [review],
    statusIndicators: [indicator],
  })()
  expect(foldEntries([entry]).statusIndicators).toEqual([indicator])
  expect(foldEntries([{ ...entry, enabled: false }]).statusIndicators).toEqual(
    [],
  )
})

it('active preview IDs are deduplicated and ordered before the limit is applied', () => {
  const values = new Map([
    ['sorting', { label: 'Sorted', value: 2 }],
    ['selection', { label: 'Selected', value: 2 }],
    ['review', { label: 'Needs review', value: 2 }],
  ])
  expect(
    summaryPreview(
      values,
      ['inactive', 'selection', 'selection', 'review', 'sorting'],
      2,
    ),
  ).toEqual(['Selected: 2', 'Needs review: 2'])
  expect(summaryPreview(values, undefined, 1)).toEqual(['Sorted: 2'])
  expect(summaryPreview(values, [], 2)).toEqual([])
  expect(summaryPreview(values, undefined, 0)).toEqual([])
  expect([...orderedSummary(values).keys()]).toEqual([
    'selection',
    'sorting',
    'review',
  ])
  const ordered = orderedSummary(values, ['missing', 'review', 'review'])
  expect([...ordered.keys()]).toEqual(['review', 'selection', 'sorting'])
  expect(summaryPreview(ordered, undefined, 2)).toEqual([
    'Needs review: 2',
    'Selected: 2',
  ])
  expect(summaryPreview(ordered, ['sorting'], 2)).toEqual(['Sorted: 2'])
  expect(values.size).toBe(3)
})
