/// <reference types="vitest/config" />
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import { sentryCloudflareVitePlugin } from '@sentry/cloudflare/vite';

// A shared pokki link lazy-loads ArtifactPage; ask for it beside the entry chunk so it is not one more round trip behind it.
const preloadArtifactPage = (): Plugin => ({
  name: 'preload-artifact-page',
  transformIndexHtml: {
    order: 'post',
    handler(_html, ctx) {
      const chunks = Object.values(ctx.bundle ?? {}).filter((c) => c.type === 'chunk');
      const page = chunks.find((c) => c.name === 'ArtifactPage');
      if (!page) return;
      const files = [page.fileName, ...page.imports.filter((f) => chunks.some((c) => c.fileName === f))].map((f) => '/' + f);
      return [
        {
          tag: 'script',
          injectTo: 'head-prepend',
          children: `if(/^\\/[pa]\\/[0-9a-f-]{36}\\/?$/i.test(location.pathname))${JSON.stringify(files)}.forEach(function(f){var l=document.createElement('link');l.rel='modulepreload';l.href=f;document.head.appendChild(l)})`,
        },
      ];
    },
  },
});

export default defineConfig({
  plugins: [
    preloadArtifactPage(),
    react(),
    tailwindcss(),
    cloudflare({
      viteEnvironment: {
        name: 'worker',
      },
    }),
    // Wraps the Worker entry and ArtifactDO with Sentry, using worker/instrument.server.ts.
    sentryCloudflareVitePlugin(),
  ],
  build: {
    // Uploaded to Sentry by the deploy script, then deleted so they are never served.
    sourcemap: 'hidden',
  },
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
