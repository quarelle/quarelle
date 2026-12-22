import '../../theme/src/theme.css'
import type { BubbleProps } from './bubbleProps'
import { useUiLocale } from '../../locale/src/UiLocaleProvider'
import { forwardRef, memo, useRef } from 'react'

import clsx from 'clsx'

import { useForwardedNode } from '../../../runtime/react/src/assignRef'
import { useRoleComponent } from '../../roles/src/useRoleComponent'
import { BubbleContext } from './BubbleContext'
import hidden from '../../styles/src/visuallyHidden.module.css'
import styles from './Bubble.module.css'

const DEFAULT_MAX = 99

export type { BubbleProps } from './bubbleProps'

// Позиционирование задаёт потребитель через className — пузырёк только рисует себя.
const BuiltinBubble = memo(
  forwardRef<HTMLSpanElement, BubbleProps>(function Bubble(
    { size = 'sm', tone = 'accent', className, children, ...rest },
    ref,
  ) {
    return (
      <span
        ref={ref}
        data-qrl-ui=""
        className={clsx(styles.bubble, styles[size], styles[tone], className)}
        {...rest}
      >
        {children}
      </span>
    )
  }),
)

/** A non-interactive count or status dot positioned by its parent. */
export const Bubble = memo(
  forwardRef<HTMLSpanElement, BubbleProps>(function Bubble(
    { max = DEFAULT_MAX, compact, children, ...props },
    ref,
  ) {
    const Indicator = useRoleComponent(BubbleContext, BuiltinBubble)
    const node = useRef<HTMLSpanElement>(null)
    const setNode = useForwardedNode(node, ref)
    const { lang, locale } = useUiLocale(compact ? node : undefined, props.lang)
    let content = children
    if (props.size !== 'dot' && typeof children === 'number') {
      const limit = max >= 0 ? max : DEFAULT_MAX
      const short = compact
        ? new Intl.NumberFormat(props.lang || locale || lang, {
            notation: 'compact',
            maximumFractionDigits: 1,
          }).format(children)
        : children > limit
          ? limit + '+'
          : undefined
      if (short !== undefined && short !== String(children))
        content =
          props['aria-hidden'] === true || props['aria-hidden'] === 'true' ? (
            short
          ) : (
            <>
              <span aria-hidden="true">{short}</span>
              <span className={hidden['visually-hidden']}>{children}</span>
            </>
          )
    }
    // Pass the finished label so a delegated Bubble cannot apply its default limit again.
    if (
      Indicator !== BuiltinBubble &&
      typeof content === 'number' &&
      content > DEFAULT_MAX
    )
      content = String(content)
    const indicator = (
      // eslint-disable-next-line react-hooks/static-components -- ADR 0243: роль задаёт экземпляр таблицы.
      <Indicator
        {...props}
        ref={setNode}
        {...(props.size === 'dot'
          ? { size: 'dot' as const }
          : { size: props.size, children: content })}
      />
    )
    return Indicator === BuiltinBubble ? (
      indicator
    ) : (
      <BubbleContext.Provider value={undefined}>
        {indicator}
      </BubbleContext.Provider>
    )
  }),
)

Bubble.displayName = 'Bubble'
