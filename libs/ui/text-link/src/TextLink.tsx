import '../../theme/src/theme.css'
import { type AnchorHTMLAttributes, forwardRef } from 'react'
import clsx from 'clsx'

import styles from './TextLink.module.css'
/** A text link with a themed color transition and an underline on keyboard focus. */
export const TextLink = forwardRef<
  HTMLAnchorElement,
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    /** Suggests downloading the file, optionally with a filename. */
    download?: AnchorHTMLAttributes<HTMLAnchorElement>['download']
    /** Where to open the link. */
    target?: AnchorHTMLAttributes<HTMLAnchorElement>['target']
    /** Relationship to the current page. */
    rel?: AnchorHTMLAttributes<HTMLAnchorElement>['rel']
    /** Link text. */
    children?: AnchorHTMLAttributes<HTMLAnchorElement>['children']
    /** Handles a click on the link. */
    onClick?: AnchorHTMLAttributes<HTMLAnchorElement>['onClick']

    /** Destination URL. */
    href: string
    /**
     * Controls link emphasis in surrounding text.
     *
     * @defaultValue `'default'`
     */
    variant?: 'default' | 'muted'
  }
>(({ className, variant, ...props }, ref) => (
  <a
    {...props}
    ref={ref}
    data-qrl-ui=""
    className={clsx(
      styles.link,
      variant === 'muted' && styles.muted,
      className,
    )}
  />
))

TextLink.displayName = 'TextLink'
