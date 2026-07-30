describe('Sessions Feature - E2E Tests', () => {
  const mockSessions = [
    {
      id: 1,
      name: 'Hatha Yoga Relax',
      date: '2026-08-10T10:00:00.000Z',
      description: 'Session douce de relaxation.',
      teacher: { id: 1, firstName: 'John', lastName: 'Doe' },
      users: [10],
    },
    {
      id: 2,
      name: 'Vinyasa Flow',
      date: '2026-08-11T15:00:00.000Z',
      description: 'Session dynamique.',
      teacher: { id: 2, firstName: 'Jane', lastName: 'Smith' },
      users: [],
    },
  ];

  it('devrait afficher la liste des sessions pour un utilisateur standard (sans boutons admin)', () => {
    // Connexion simulée d'un utilisateur classique dans le localStorage
    localStorage.setItem('token', 'fake-user-token');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 10,
        email: 'user@example.com',
        firstName: 'User',
        lastName: 'Standard',
        admin: false,
      })
    );

    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: mockSessions,
    }).as('getSessions');

    cy.visit('/sessions');
    cy.wait('@getSessions');

    // Vérification du contenu
    cy.contains('Yoga Sessions').should('be.visible');
    cy.contains('Hatha Yoga Relax').should('be.visible');
    cy.contains('Vinyasa Flow').should('be.visible');

    // Pour un utilisateur classique : le bouton "Create Session" ne doit pas exister
    cy.contains('Create Session').should('not.exist');
    cy.contains('Delete').should('not.exist');
    cy.contains('View Details').should('be.visible');
  });

  it('devrait afficher le bouton Create Session et les boutons Delete pour un administrateur', () => {
    // Connexion simulée d'un administrateur
    localStorage.setItem('token', 'fake-admin-token');
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 1,
        email: 'admin@example.com',
        firstName: 'Admin',
        lastName: 'User',
        admin: true,
      })
    );

    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: mockSessions,
    }).as('getSessionsAdmin');

    cy.visit('/sessions');
    cy.wait('@getSessionsAdmin');

    // Pour l'admin : le bouton "Create Session" et les boutons "Delete" doivent être visibles
    cy.contains('Create Session').should('be.visible');
    cy.contains('Delete').should('be.visible');
  });
});
