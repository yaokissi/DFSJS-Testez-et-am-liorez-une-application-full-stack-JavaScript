describe('Login Feature - E2E Tests', () => {
  beforeEach(() => {
    // Vider le localStorage avant chaque test E2E pour démarrer hors connexion
    cy.clearLocalStorage();
  });

  it('devrait connecter un utilisateur avec succès et le rediriger vers la page des sessions', () => {
    // 1. Interception de la requête POST /api/auth/login pour envoyer une fausse réponse réussie
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 200,
      body: {
        id: 1,
        email: 'user@example.com',
        firstName: 'John',
        lastName: 'Doe',
        admin: false,
        token: 'fake-jwt-token',
      },
    }).as('loginReq');

    // Interception de la requête GET /api/session qui est déclenchée lors de l'arrivée sur la page /sessions
    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: [],
    }).as('getSessionsReq');

    // 2. Visite de la page de connexion
    cy.visit('/login');

    // 3. Remplissage des champs du formulaire
    cy.get('#email').type('user@example.com');
    cy.get('#password').type('password123');

    // 4. Soumission du formulaire
    cy.get('button[type="submit"]').click();

    // 5. Attente de la requête API et vérifications
    cy.wait('@loginReq');
    cy.url().should('include', '/sessions');
    cy.contains('Yoga Sessions').should('be.visible');
  });

  it('devrait afficher un message d erreur en cas de mauvais identifiants (401)', () => {
    // Interception avec statut 401 Unauthorized
    cy.intercept('POST', '/api/auth/login', {
      statusCode: 401,
      body: {
        message: 'Invalid credentials',
      },
    }).as('loginErrorReq');

    cy.visit('/login');

    cy.get('#email').type('wrong@example.com');
    cy.get('#password').type('badpassword');
    cy.get('button[type="submit"]').click();

    cy.wait('@loginErrorReq');
    // Vérification de l'affichage du message d'erreur
    cy.contains('Invalid credentials').should('be.visible');
  });

  it('devrait exiger le remplissage des champs obligatoires via validation HTML5', () => {
    cy.visit('/login');

    // Vérifie que les attributs HTML 'required' sont présents
    cy.get('#email').should('have.attr', 'required');
    cy.get('#password').should('have.attr', 'required');
  });
});
