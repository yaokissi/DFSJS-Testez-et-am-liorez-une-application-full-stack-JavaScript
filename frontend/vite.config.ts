import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  // Configuration pour Vitest (environnement de test React)
  test: {
    // Simule un environnement de navigateur DOM avec jsdom
    environment: 'jsdom',
    // Permet d'utiliser 'describe', 'it', 'expect' sans devoir les importer dans chaque fichier
    globals: true,
    // Fichier d'initialisation chargé avant chaque suite de tests
    setupFiles: './src/setupTests.ts',
    // Configuration de la couverture de code (coverage)
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      // Fichiers à exclure de la couverture de test (ex: main.tsx, types, etc.)
      exclude: [
        'src/main.tsx',
        'src/vite-env.d.ts',
        'src/types/**',
        'node_modules/**',
        'dist/**',
      ],
      // Exigence du projet : 80% minimum de couverture sur tous les indicateurs
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
