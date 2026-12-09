import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { inkPlugin } from './src/dialog/inkPlugin.ts';

// Relatieve base zodat de build werkt onder https://<user>.github.io/<repo>/
export default defineConfig({
  base: './',
  plugins: [react(), inkPlugin('ink')],
  test: {
    environment: 'node',
    passWithNoTests: true,
    include: ['src/**/*.test.ts'],
  },
});
