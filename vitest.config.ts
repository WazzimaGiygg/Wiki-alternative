import path from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), '.'),
    },
  },
  test: {
    globals: false,
    environment: 'node',
    include: ['tests/**/*.spec.{ts,tsx}'],
    exclude: [
      'tests/e2e/**',
      'node_modules/**',
      'dist/**',
      'playwright-report/**',
      'test-results/**',
    ],
    clearMocks: true,
    restoreMocks: true,
    testTimeout: 15_000,
    hookTimeout: 15_000,
    reporters: process.env.CI ? ['default', 'junit'] : ['default'],
    outputFile: process.env.CI ? { junit: './coverage/junit-report.xml' } : undefined,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'text-summary', 'lcov', 'json-summary'],
      reportsDirectory: './coverage',
      include: [
        'src/server/**/*.ts',
        'src/utils/**/*.ts',
        'src/services/backgroundLogService.ts',
        'src/data/collectionsTaxonomy.ts',
      ],
      exclude: ['**/*.d.ts', 'src/**/*.test.*', 'tests/**'],
      thresholds: {
        lines: 20,
        functions: 20,
        branches: 15,
        statements: 20,
      },
    },
  },
});
