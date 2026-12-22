import { createElement } from 'react'
import { usePanelTable } from '../../../engine/src/panels/panelContext'
import { viewSettingsSectionsOf } from '../../../engine/src/panels/viewSettings'
import { ViewSettingsButton as Trigger } from '../settings/ViewSettings/ViewSettingsButton'
/** The current grid's view settings trigger, when sections are registered. */
export function ViewSettingsButton() {
  const table = usePanelTable()
  return viewSettingsSectionsOf(table).length
    ? createElement(Trigger, { table })
    : null
}
