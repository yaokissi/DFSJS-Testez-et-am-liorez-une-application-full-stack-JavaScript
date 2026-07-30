// Importe les matchers personnalisés de jest-dom pour Vitest (ex: toBeInTheDocument(), toBeVisible(), etc.)
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Nettoie automatiquement le DOM virtuel après chaque test pour éviter qu'un test n'impacte le suivant
afterEach(() => {
  cleanup();
});
