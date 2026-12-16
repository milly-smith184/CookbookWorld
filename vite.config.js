
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* Configures Vite and Vitest for the CookbookWorld frontend. */
export default defineConfig({
  plugins: [react()],

  /* Forwards frontend API requests to the Express backend. */
  server: {
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
      },
    },
  },

  /* Configures the frontend testing environment. */
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',

    /* Runs only the frontend React component tests. */
    include: ['tests/**/*.test.jsx'],

    /* Excludes the backend Jest test files. */
    exclude: ['tests/**/*.test.js'],

    css: true,
  },
});
