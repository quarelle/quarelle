import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import {
  forbiddenImports,
  packageNames,
} from './tools/workspace/workspacePackages.ts'
import { readSourceProjects } from './tools/workspace/sourceProjects.mjs'
import { sourceBoundaries } from './tools/workspace/sourceBoundaries.mjs'

export default tseslint.config(
  {
    ignores: [
      '.nx',
      // Generated package archives, extracted fixtures and Nx probes.
      'tmp/',
      'dist',
      'node_modules',
      '**/storybook-static/**',
      'coverage',
      'performance-results',
      // Сайт документации (ADR 0113): зависимости, сборка, сгенерированный справочник.
      'apps/docs/node_modules',
      'apps/docs/dist',
      'apps/storybook-*/dist',
      'packages/*/dist',
      'apps/docs/.astro',
      'apps/docs/src/generated',
      '.claude',
      // Исходники upstream с патчем (ADR 0143): свой стиль, правки — только патчем.
      'libs/runtime/virtualization/src',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx,js,mjs,cjs,mts,cts}'],
    plugins: { quarelle: { rules: { 'source-boundaries': sourceBoundaries } } },
    rules: { 'quarelle/source-boundaries': ['error', readSourceProjects()] },
  },
  ...packageNames.map(name => ({
    files: [`packages/${name}/src/**/*.{ts,tsx,js,mjs}`],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: forbiddenImports(name),
              caseSensitive: true,
              message: 'Use an allowed package export (ADR 0424).',
            },
          ],
        },
      ],
    },
  })),
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      globals: { ...globals.browser },
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    // Старые inline-директивы из прежнего Nx-пресета больше не актуальны
    linterOptions: {
      reportUnusedDisableDirectives: 'off',
    },
    rules: {
      // Полный набор react-hooks 7, включая правила React Compiler.
      ...reactHooks.configs['recommended-latest'].rules,
      // Изоморфный эффект раскладки (ADR 0091) проверяется как useLayoutEffect.
      'react-hooks/exhaustive-deps': [
        'warn',
        { additionalHooks: '(useIsomorphicLayoutEffect)' },
      ],
      '@typescript-eslint/no-explicit-any': 'off',
      // `interface X extends Y {}` — легитимный паттерн (declaration merging,
      // номинальные псевдонимы), пустое тело здесь не ошибка.
      '@typescript-eslint/no-empty-object-type': [
        'error',
        { allowInterfaces: 'with-single-extends' },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  // Аугментации типов используют пустые интерфейсы намеренно
  {
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/no-empty-object-type': 'off',
    },
  },
  // ADR 0010 (R1): слой `core` не импортирует конкретные плагины — стрелка
  // зависимости смотрит вверх (плагины → контракт core/pluginContract ← ядро).
  // Инверсия выполнена целиком, включая `createHooks` (types-mode b: `PluginsHooks`
  // пуст, тип хуков выводится из набора `plugins`), поэтому уровень — `error`.
  {
    files: ['libs/grid/engine/src/**/*.{ts,tsx}'],
    ignores: ['libs/grid/engine/src/**/__tests__/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/plugins', '**/plugins/**'],
              message:
                'ADR 0010 (R1): core не импортирует конкретные плагины. Плагин приносит feature/column/state-слайс сам (RegistryEntry), а core остаётся обобщённым. Контракт — в core/pluginContract.',
            },
          ],
        },
      ],
    },
  },
  // Тестовые хосты отдают тесту экземпляр таблицы и сеттеры через переменные модуля —
  // это канал наблюдения, а не состояние компонента.
  {
    files: [
      'tests/**/*.{ts,tsx}',
      'libs/**/test/**/*.{ts,tsx}',
      '{apps/storybook-*,tools/storybook}/unit/**/*.{ts,tsx}',
      '**/stories/__tests__/**/*.{ts,tsx}',
    ],
    rules: {
      'react-hooks/globals': 'off',
      'react-hooks/immutability': 'off',
    },
  },
  // Демо-истории — послабления
  {
    files: [
      '{apps/storybook-*,tools/storybook}/stories/**/*.{ts,tsx}',
      'examples/storybook/**/*.{ts,tsx}',
    ],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  // Node-скрипты сборки/отчётов
  {
    files: [
      'tools/**/*.{js,mjs,cjs}',
      'tests/consumers/**/*.{js,mjs,cjs}',
      '.agents/skills/monitor-ci/scripts/*.mjs',
      // Сайт документации (ADR 0113): конфиги и скрипты сборки — в Node.
      'apps/docs/*.mjs',
      'apps/docs/scripts/**/*.mjs',
    ],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
  // Отключает правила ESLint, конфликтующие с Prettier (должно идти последним)
  prettier,
)
