import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    include: [
      'tests/unit/**/*.test.ts',
      'tests/propiedades/**/*.test.ts',
      'tests/casos-dorados/**/*.test.ts',
    ],
    coverage: {
      provider: 'v8',
      include: ['src/motor/**/*.ts', 'src/lib/**/*.ts'],
      exclude: ['src/motor/**/index.ts', 'src/motor/**/tipos.ts'],
      thresholds: { lines: 95, functions: 95, branches: 95, statements: 95 },
      reporter: ['text', 'html'],
    },
  },
});
