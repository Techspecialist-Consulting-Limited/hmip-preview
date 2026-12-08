import react from '@vitejs/plugin-react';
import { rm } from 'node:fs/promises';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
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
