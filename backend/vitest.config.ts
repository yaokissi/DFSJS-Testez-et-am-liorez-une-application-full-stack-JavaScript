import { defineConfig } from 'vitest/config';

// Configuration de Vitest pour le Back-End Node.js / Express
export default defineConfig({
  test: {
    // Environnement d'exécution Node.js (pas de DOM browser nécessaire)
    environment: 'node',
    // Globals facultatifs (ex: describe, it, expect sans les importer)
    globals: true,
    // Configuration des rapports et des seuils de couverture de code
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      // EXCLUSION EXPLICITE DES DTO ET DES SCHÉMAS DE VALIDATION ZOD
      // conformément aux consignes du projet !
      exclude: [
        'src/dto/**',
        'node_modules/**',
        'dist/**',
        '**/*.d.ts',
        'vitest.config.ts',
      ],
      // Seuils exigés par le projet (80% minimum sur tous les critères)
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
