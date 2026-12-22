import type { UiRoleProps } from '@quarelle/core'

type Issue = UiRoleProps['CellIssue']
export type Action = NonNullable<Issue['actions']>[number]
export type Detail = NonNullable<Issue['details']>[number]
