import { defineConfig } from 'cypress';

// Configuration principale de Cypress pour nos tests E2E
export default defineConfig({
  e2e: {
    // URL de base de notre application React en dev
    baseUrl: 'http://localhost:3000',
    // Emplacement de nos fichiers de tests E2E
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    // Fichier d'initialisation Cypress chargé avant chaque suite E2E
    supportFile: 'cypress/support/e2e.ts',
    // Désactive l'enregistrement vidéo pour accélérer l'exécution en CLI
    video: false,
    // Prend une capture d'écran automatique en cas d'échec d'un test
    screenshotOnRunFailure: true,
  },
});
