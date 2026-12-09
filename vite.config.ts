import react from '@vitejs/plugin-react';
import { rm } from 'node:fs/promises';
import { defineConfig } from 'vite';

export default defineConfig(({ mode, command }) => ({
  define: { __DEMO__: JSON.stringify(command === 'serve' || mode === 'sample') },
  plugins: [
    react(),
    {
      // Loads the main font with the page, so text does not change size when it arrives.
      name: 'preload-main-font',
      apply: 'build' as const,
      transformIndexHtml: {
        order: 'post' as const,
        handler(html: string, ctx: { bundle?: Record<string, unknown> }) {
          const file = Object.keys(ctx.bundle ?? {}).find((name) => /inter-latin-wght-normal.*.woff2$/.test(name));
          return file ? html.replace('</head>', `  <link rel="preload" href="/${file}" as="font" type="font/woff2" crossorigin />
  </head>`) : html;
        },
      },
    },
    {
      // Pictures of invented listings must not ship. `--mode sample` keeps them for a presentation build.
      name: 'drop-sample-pictures',
      apply: 'build' as const,
      closeBundle: async () => {
        if (mode !== 'sample') await rm('dist/images/dev', { recursive: true, force: true });
      },
    },
  ],
}));
