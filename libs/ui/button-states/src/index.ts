export interface ButtonAppearanceProps {
  /** Transparent ghost, bordered outline or elevated overlay. Button defaults to outline and IconButton to ghost. */
  variant?: 'outline' | 'ghost' | 'overlay'
}

export { useButtonStates, type ButtonStatesProps } from './useButtonStates'
