import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: true,
    rollupOptions: {
      input: {
        home: resolve(root, 'index.html'),
        'project-dashboard': resolve(root, 'examples/project-dashboard/index.html'),
        'learning-home': resolve(root, 'examples/learning-home/index.html'),
        'learning-plan': resolve(root, 'examples/learning-plan/index.html'),
        'course-activity': resolve(root, 'examples/course-activity/index.html')
      },
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]'
      }
    }
  },
  server: { host: '127.0.0.1', port: 5173 },
  preview: { host: '127.0.0.1', port: 4173 }
});
