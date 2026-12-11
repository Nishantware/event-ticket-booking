import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      // Process entry points only wire modules together.
      exclude: ['src/server.ts', 'src/seed.ts'],
      reporter: ['text', 'html'],
    },
  },
});
