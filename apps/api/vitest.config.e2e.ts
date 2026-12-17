import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Las suites comparten el mismo PostgreSQL desechable: en serie para no competir al crear el esquema.
    fileParallelism: false,
  },
});
