export interface ButtonAppearanceProps {
  /**
   * Visual appearance of the action or link.
   *
   * @defaultValue `'outline'`
   */
  variant?: 'outline' | 'ghost' | 'overlay'
}

export { useButtonStates, type ButtonStatesProps } from './useButtonStates'
