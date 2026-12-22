type RealTapDriver = (at: { x: number; y: number }) => Promise<void>
export let realTapDriver: RealTapDriver | undefined

/** Тестовая среда подключает CDP; живой Storybook выполняет шаг сам, как остальные гайды. */
export const setRealTapDriver = (driver: RealTapDriver) => {
  realTapDriver = driver
}

export interface TouchPoint {
  x: number
  y: number
}

type RealTouchDragDriver = (
  from: TouchPoint,
  to: TouchPoint,
  hold: boolean,
) => Promise<void>
export let realTouchDragDriver: RealTouchDragDriver | undefined

export const setRealTouchDragDriver = (driver: RealTouchDragDriver) => {
  realTouchDragDriver = driver
}

export const clearRealTouchDrivers = () => {
  realTapDriver = undefined
  realTouchDragDriver = undefined
}
