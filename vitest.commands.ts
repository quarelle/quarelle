// Команды браузерных тестов — один объект для Chromium, движков и мобильной эмуляции
// (ADR 0084, CB3): конфиг, переопределяющий `test`, их не теряет.
import { axTree } from './examples/storybook/shared/__tests__/a11y.commands.ts'
import {
  collectGarbage,
  domCounters,
  globalListeners,
  heapUsed,
  retainingPaths,
} from './examples/storybook/shared/__tests__/memory.commands.ts'
import {
  forcedColors,
  moreContrast,
  reducedMotion,
} from './examples/storybook/shared/__tests__/motion.commands.ts'
import {
  heldModuleRequests,
  releaseModule,
  routeModule,
} from './examples/storybook/shared/__tests__/network.commands.ts'
import {
  realDrag,
  realDragHold,
  realMouseDown,
  realMouseMove,
  realMouseUp,
  realSwipe,
  realTap,
  realTouchDown,
  realTouchMove,
  realTouchUp,
  realWheel,
} from './examples/storybook/shared/__tests__/pointer.commands.ts'
import {
  renderTraceStart,
  renderTraceStop,
} from './examples/storybook/shared/__tests__/work.commands.ts'

// Дерево доступности Chromium через CDP (ADR 0033); настоящий drag мышью (TQ3);
// задержка и отказ загрузки модуля (ADR 0061); касания мобильной эмуляции (ADR 0084);
// память страницы через CDP (ADR 0092); раскладка и стили для счётчиков работы (ADR 0099).
export const testCommands = {
  axTree,
  collectGarbage,
  domCounters,
  globalListeners,
  heapUsed,
  retainingPaths,
  forcedColors,
  moreContrast,
  reducedMotion,
  realDrag,
  realDragHold,
  realMouseDown,
  realMouseMove,
  realMouseUp,
  realSwipe,
  realTap,
  realTouchDown,
  realTouchMove,
  realTouchUp,
  realWheel,
  routeModule,
  releaseModule,
  heldModuleRequests,
  renderTraceStart,
  renderTraceStop,
}
