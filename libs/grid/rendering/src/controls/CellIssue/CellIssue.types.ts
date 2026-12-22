export interface CellIssueAction {
  id: string
  label: string
  onSelect: () => void
  /** Emphasize the primary action. */
  primary?: boolean
  /** Destructive action that discards user data. */
  tone?: 'danger'
}

/** A labeled value, such as the original or edited value. */
export interface CellIssueDetail {
  label: string
  value: string
}

export interface CellIssueProps {
  /** Reason to display and expose as the accessible description. */
  reason: string
  /** Accessible name of the trigger. */
  label: string
  /** Title of the issue details. Defaults to the trigger label. */
  title?: string
  /** Optional detail rows for the issue presentation. */
  details?: readonly CellIssueDetail[]
  /** Available commands, such as retrying or discarding the edit. */
  actions?: readonly CellIssueAction[]
  /** Visual tone for a failure or an unsaved draft. Defaults to error. */
  tone?: 'error' | 'draft'
}
