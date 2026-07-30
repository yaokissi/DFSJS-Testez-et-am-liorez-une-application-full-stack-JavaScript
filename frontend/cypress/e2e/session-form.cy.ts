describe('Session Form Feature (Create & Edit) - E2E Tests', () => {
  const mockTeachers = [
    { id: 1, firstName: 'John', lastName: 'Doe' },
    { id: 2, firstName: 'Jane', lastName: 'Smith' },
  ];

  beforeEach(() => {
    // Connexion simulée d'un administrateur
    localStorage.setItem('token', 'fake-admin-token');
    localStorage.setItem(
      'user',
      JSON.stringify({ id: 1, email: 'admin@example.com', admin: true })
    );
  });

  it('devrait permettre a un administrateur de créer une nouvelle session de yoga', () => {
    cy.intercept('GET', '/api/teacher', {
      statusCode: 200,
      body: mockTeachers,
    }).as('getTeachers');

    cy.intercept('POST', '/api/session', {
      statusCode: 201,
      body: {
        id: 3,
        name: 'Kundalini Energy',
        date: '2026-10-01T10:00:00.000Z',
        description: 'Session intense d éveil.',
        teacherId: 1,
      },
    }).as('createSessionReq');

    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: [],
    }).as('getSessionsAfterCreate');

    cy.visit('/sessions/create');
    cy.wait('@getTeachers');

    cy.contains('Create New Session').should('be.visible');

    // Remplissage du formulaire
    cy.get('#name').type('Kundalini Energy');
    cy.get('#date').type('2026-10-01');
    cy.get('#teacherId').select('1');
    cy.get('#description').type('Session intense d éveil.');

    cy.get('button[type="submit"]').click();

    cy.wait('@createSessionReq');
    cy.url().should('include', '/sessions');
  });

  it('devrait pré-remplir le formulaire et permettre de modifier une session existante', () => {
    const mockExistingSession = {
      id: 1,
      name: 'Yin Restorative Flow',
      date: '2026-10-15T10:00:00.000Z',
      description: 'Relaxation profonde.',
      teacher: { id: 2, firstName: 'Jane', lastName: 'Smith' },
      users: [],
    };

    cy.intercept('GET', '/api/teacher', {
      statusCode: 200,
      body: mockTeachers,
    }).as('getTeachers');

    cy.intercept('GET', '/api/session/1', {
      statusCode: 200,
      body: mockExistingSession,
    }).as('getExistingSession');

    cy.intercept('PUT', '/api/session/1', {
      statusCode: 200,
      body: { ...mockExistingSession, name: 'Yin Restorative Flow Updated' },
    }).as('updateSessionReq');

    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: [],
    }).as('getSessionsAfterUpdate');

    cy.visit('/sessions/edit/1');
    cy.wait(['@getTeachers', '@getExistingSession']);

    cy.contains('Edit Session').should('be.visible');
    cy.get('#name').should('have.value', 'Yin Restorative Flow');

    // Modification du titre
    cy.get('#name').clear().type('Yin Restorative Flow Updated');
    cy.get('button[type="submit"]').click();

    cy.wait('@updateSessionReq');
    cy.url().should('include', '/sessions');
  });
});
