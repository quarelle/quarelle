/**
 * Значок состояния кита (ADR 0183, PK16): фокусируемый значок с причиной — её имя для
 * скринридера и текст тултипа; тон ошибки или обычный.
 */
import type { StatusIconProps } from './StatusIcon.types'
import { useUiComponent } from '../components'
import { Tooltip } from '../../../../../ui/tooltip/src'

import styles from './StatusIcon.module.css'

const BuiltinStatusIcon = ({
  reason,
  icon,
  tone = 'error',
  ...rest
}: StatusIconProps) => (
  <Tooltip interactive={false} title={reason}>
    <span
      {...rest}
      className={styles.icon}
      data-tone={tone}
      role="img"
      aria-label={reason}
      tabIndex={0}
    >
      {icon}
    </span>
  </Tooltip>
)

export function StatusIcon(props: StatusIconProps) {
  const Indicator = useUiComponent('StatusIcon', BuiltinStatusIcon)
  // eslint-disable-next-line react-hooks/static-components -- ADR 0243: роль задаёт экземпляр таблицы.
  return <Indicator {...props} />
}
