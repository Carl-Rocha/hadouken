import { defineConfig } from 'vite';

export default defineConfig({
  root: 'demo',
  base: '/hadouken/',
  build: { outDir: '../dist', emptyOutDir: true },
});
