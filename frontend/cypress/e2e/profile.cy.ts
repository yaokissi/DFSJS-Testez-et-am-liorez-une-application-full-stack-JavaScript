describe('Profile Feature - E2E Tests', () => {
  const mockUserProfile = {
    id: 10,
    email: 'user10@example.com',
    firstName: 'Alice',
    lastName: 'Wonderland',
    admin: false,
    createdAt: '2026-01-10T00:00:00.000Z',
    updatedAt: '2026-01-10T00:00:00.000Z',
  };

  beforeEach(() => {
    localStorage.setItem('token', 'fake-user-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 10, email: 'user10@example.com', admin: false })
    );
  });

  it('devrait afficher correctement les informations du compte de l utilisateur', () => {
    cy.intercept('GET', '/api/user/10', {
      statusCode: 200,
      body: mockUserProfile,
    }).as('getUserProfile');

    cy.visit('/profile');
    cy.wait('@getUserProfile');

    cy.contains('My Profile').should('be.visible');
    cy.contains('Alice').should('be.visible');
    cy.contains('Wonderland').should('be.visible');
    cy.contains('user10@example.com').should('be.visible');
    cy.contains('User').should('be.visible');
  });

  it('devrait permettre a un utilisateur de supprimer son propre compte', () => {
    cy.intercept('GET', '/api/user/10', {
      statusCode: 200,
      body: mockUserProfile,
    }).as('getUserProfileForDelete');

    cy.intercept('DELETE', '/api/user/10', {
      statusCode: 200,
      body: { message: 'User deleted successfully' },
    }).as('deleteUserReq');

    cy.visit('/profile');
    cy.wait('@getUserProfileForDelete');

    cy.contains('Delete Account').click();
    cy.wait('@deleteUserReq');

    // L'utilisateur doit être redirigé vers /login
    cy.url().should('include', '/login');
  });
});
