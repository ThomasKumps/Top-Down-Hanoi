import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Relatieve base zodat de build werkt onder https://<user>.github.io/<repo>/
export default defineConfig({
  base: './',
  plugins: [react()],
  test: {
    environment: 'node',
    passWithNoTests: true,
    include: ['src/**/*.test.ts'],
  },
});
