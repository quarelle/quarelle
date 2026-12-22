import { waitFor } from 'storybook/test'
export const LOAD_TIMEOUT = 5000
/**
 * Конечные анимации доиграны и грид нарисован целиком (ADR 0203): снимок и axe не застают
 * промежуточный кадр.
 */
export const settle = async () => {
  await new Promise(resolve => requestAnimationFrame(resolve))
  for (
    let frames = 0;
    frames < 120 &&
    document.querySelector?.(
      '[data-portions-pending], [data-qrl-grid-pending]',
    );
    frames++
  ) {
    await new Promise(resolve => requestAnimationFrame(resolve))
  }
  for (const animation of document.getAnimations()) {
    if (animation.effect?.getTiming().iterations !== Infinity) {
      animation.finish()
    }
  }
  await new Promise(resolve => requestAnimationFrame(resolve))
}
/** Ждёт, пока проверка пройдёт: задержки демо-«сервера» длиннее таймаута `waitFor`. */
export const until = <T>(check: () => T) =>
  waitFor(check, { timeout: LOAD_TIMEOUT })
