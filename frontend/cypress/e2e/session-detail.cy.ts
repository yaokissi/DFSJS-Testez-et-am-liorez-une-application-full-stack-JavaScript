describe('Session Detail Feature - E2E Tests', () => {
  const mockSessionDetail = {
    id: 1,
    name: 'Ashtanga Primary Series',
    date: '2026-09-15T09:00:00.000Z',
    description: 'Série traditionnelle de postures de yoga.',
    teacher: { id: 1, firstName: 'Pattabhi', lastName: 'Jois' },
    users: [10],
  };

  it('devrait afficher les détails de la session et permettre a un élève de s inscrire', () => {
    // Utilisateur non inscrit (id 20)
    localStorage.setItem('token', 'fake-user-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 20, email: 'user20@example.com', admin: false })
    );

    cy.intercept('GET', '/api/session/1', {
      statusCode: 200,
      body: mockSessionDetail,
    }).as('getSessionDetail');

    cy.intercept('POST', '/api/session/1/participate/20', {
      statusCode: 200,
      body: { message: 'Successfully joined' },
    }).as('joinSessionReq');

    cy.visit('/sessions/1');
    cy.wait('@getSessionDetail');

    // Vérification de l'affichage des informations
    cy.contains('Ashtanga Primary Series').should('be.visible');
    cy.contains('Pattabhi Jois').should('be.visible');
    cy.contains('Série traditionnelle de postures de yoga.').should('be.visible');

    // Cliquer sur le bouton "Join Session"
    cy.contains('Join Session').click();
    cy.wait('@joinSessionReq');
  });

  it('devrait permettre a un élève déjà inscrit de se désinscrire (Leave Session)', () => {
    // Utilisateur déjà inscrit (id 10)
    localStorage.setItem('token', 'fake-user-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 10, email: 'user10@example.com', admin: false })
    );

    cy.intercept('GET', '/api/session/1', {
      statusCode: 200,
      body: mockSessionDetail,
    }).as('getSessionDetail');

    cy.intercept('DELETE', '/api/session/1/participate/10', {
      statusCode: 200,
      body: { message: 'Successfully left' },
    }).as('leaveSessionReq');

    cy.visit('/sessions/1');
    cy.wait('@getSessionDetail');

    cy.contains('Leave Session').click();
    cy.wait('@leaveSessionReq');
  });

  it('devrait afficher le bouton Delete pour l administrateur et supprimer la session', () => {
    localStorage.setItem('token', 'fake-admin-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 1, email: 'admin@example.com', admin: true })
    );

    cy.intercept('GET', '/api/session/1', {
      statusCode: 200,
      body: mockSessionDetail,
    }).as('getSessionDetailAdmin');

    cy.intercept('DELETE', '/api/session/1', {
      statusCode: 200,
      body: { message: 'Session deleted successfully' },
    }).as('deleteSessionReq');

    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: [],
    }).as('getSessionsList');

    cy.visit('/sessions/1');
    cy.wait('@getSessionDetailAdmin');

    cy.contains('Delete').should('be.visible');

    // Confirmation automatique de la boîte window.confirm de Cypress
    cy.contains('Delete').click();
    cy.wait('@deleteSessionReq');

    // Doit être redirigé vers /sessions
    cy.url().should('include', '/sessions');
  });
});
