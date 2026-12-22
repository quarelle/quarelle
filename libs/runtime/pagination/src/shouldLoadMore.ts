interface EdgeInput {
  /** От конца тела до нижнего края области прокрутки, px; меньше нуля — конец виден. */
  distance: number
  thresholdPx: number
  /** Последний ответ не принёс строк: до следующей прокрутки не просить. */
  stalled: boolean
  loaded: number
}

export const shouldLoadMore = ({
  distance,
  thresholdPx,
  stalled,
  loaded,
}: EdgeInput) => !stalled && loaded > 0 && distance <= thresholdPx
