/// <reference types="vitest/config" />
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    cloudflare({
      viteEnvironment: {
        name: 'worker',
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    // Each Durable Object test file cold-imports the worker in its first test; under a parallel
    // run on a busy machine that alone can pass vitest's 5s default.
    testTimeout: 20_000,
  },
  environments: {
    worker: {
      build: {
        sourcemap: true,
      },
    },
  },
});
