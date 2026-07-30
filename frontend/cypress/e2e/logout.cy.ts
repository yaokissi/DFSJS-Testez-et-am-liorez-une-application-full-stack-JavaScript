describe('Logout Feature - E2E Tests', () => {
  it('devrait deconnecter l utilisateur lors du clic sur le bouton Logout', () => {
    localStorage.setItem('token', 'fake-user-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 10, email: 'user@example.com', admin: false })
    );

    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: [],
    }).as('getSessions');

    cy.visit('/sessions');
    cy.wait('@getSessions');

    // Cliquer sur le bouton Logout dans la barre de navigation
    cy.contains('Logout').click();

    // Doit rediriger vers /login et vider le token du localStorage
    cy.url().should('include', '/login');
    cy.window().then((win) => {
      expect(win.localStorage.getItem('token')).to.be.null;
    });
  });
});
