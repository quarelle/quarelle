export const collectionFields = {
  loadingState: [
    'Состояние запроса вариантов или следующей страницы.',
    'Request state for options or the next page.',
    "'idle'",
  ],
  loadErrorMessage: [
    'Пояснение к ошибке загрузки.',
    'Details for a failed request.',
  ],
  onRetry: [
    'Показывает кнопку повтора при ошибке.',
    'Offers a retry action after a request fails.',
  ],
  onLoadMore: [
    'Показывает кнопку запроса следующей страницы.',
    'Offers a button to request the next page.',
  ],
  resultsQuery: [
    'Запрос показанной выдачи. Пустая строка тоже включает серверный режим.',
    'Query for the displayed results. An empty string also enables server mode.',
  ],
} as const
export const searchFields = {
  pending: [
    'Защищает выбор от изменений во время сохранения.',
    'Locks selection changes while saving.',
    'false',
  ],

  onQueryChange: [
    'Получает текст при вводе и сбросе поиска.',
    'Receives search input changes and resets.',
  ],
  selectedOptions: [
    'Сведения о выбранных значениях вне текущей страницы.',
    'Selected options outside the current page.',
  ],
} as const
