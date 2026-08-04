// Importation du registre du reporter Mochawesome pour Cypress
import 'cypress-mochawesome-reporter/register';
import './commands';

// Empêche Cypress d'échouer un test sur des erreurs d'exceptions non attrapées de l'application
Cypress.on('uncaught:exception', () => {
  return false;
});
