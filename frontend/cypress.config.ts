import { defineConfig } from 'cypress';
// @ts-ignore - cypress-mochawesome-reporter n'a pas de déclarations TypeScript d'origine
import mochawesomeReporter from 'cypress-mochawesome-reporter/plugin';

// Configuration principale de Cypress avec le reporter HTML Mochawesome
export default defineConfig({
  reporter: 'cypress-mochawesome-reporter',
  reporterOptions: {
    reportDir: 'cypress/reports',
    charts: true,
    reportPageTitle: 'Yoga Studio - Cypress E2E Test Report',
    embeddedScreenshots: true,
    inlineAssets: true,
    saveAllAttempts: false,
  },
  e2e: {
    baseUrl: 'http://localhost:3000',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    supportFile: 'cypress/support/e2e.ts',
    video: false,
    screenshotOnRunFailure: true,
    setupNodeEvents(on, config) {
      mochawesomeReporter(on);
      return config;
    },
  },
});
