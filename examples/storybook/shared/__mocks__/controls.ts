/**
 * История состояния примитива `UI/*`: вкладки Controls нет, вариации — в `Playground`
 * (ADR 0117, SN30).
 */
export const noControls = () => ({ controls: { disable: true } })

/**
 * `Playground` примитива `UI/*`: явный список контролов — только то, что осмысленно менять
 * (ADR 0117, SN30).
 */
export const defaultControls = (...names: string[]) => ({
  controls: { include: names },
})
