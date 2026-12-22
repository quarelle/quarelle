import type { Draft } from '../../../../grid/engine/src/actions/drafts/drafts'
import {
  reportAction,
  userSourceOf,
} from '../../../../grid/engine/src/diagnostics/debugActions'
/** Действие пульта — в канал действий (ADR 0125). */
export const reportDraftAction = (
  table: unknown,
  action: 'show' | 'apply' | 'discard' | 'applyAll' | 'discardAll',
  draft: Draft | undefined,
  event: unknown,
) =>
  reportAction(table, {
    plugin: 'unsavedChanges',
    action,
    ...(draft ? { detail: { kind: draft.kind, target: draft.target } } : {}),
    source: userSourceOf(event),
  })
