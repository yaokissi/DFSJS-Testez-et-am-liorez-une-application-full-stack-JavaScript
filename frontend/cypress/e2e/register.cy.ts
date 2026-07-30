describe('Register Feature - E2E Tests', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
  });

  it('devrait créer un nouveau compte utilisateur et rediriger vers /sessions', () => {
    // Interception de l'inscription
    cy.intercept('POST', '/api/auth/register', {
      statusCode: 201,
      body: {
        id: 2,
        email: 'jane.smith@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
        admin: false,
        token: 'fake-jwt-register-token',
      },
    }).as('registerReq');

    cy.intercept('GET', '/api/session', {
      statusCode: 200,
      body: [],
    }).as('getSessionsReq');

    cy.visit('/register');

    cy.get('#firstName').type('Jane');
    cy.get('#lastName').type('Smith');
    cy.get('#email').type('jane.smith@example.com');
    cy.get('#password').type('Password123');

    cy.get('button[type="submit"]').click();

    cy.wait('@registerReq');
    cy.url().should('include', '/sessions');
  });

  it('devrait afficher une erreur si l email existe déjà (400)', () => {
    cy.intercept('POST', '/api/auth/register', {
      statusCode: 400,
      body: {
        message: 'Email already exists',
      },
    }).as('registerDuplicateReq');

    cy.visit('/register');

    cy.get('#firstName').type('Jane');
    cy.get('#lastName').type('Smith');
    cy.get('#email').type('existing@example.com');
    cy.get('#password').type('Password123');

    cy.get('button[type="submit"]').click();

    cy.wait('@registerDuplicateReq');
    cy.contains('Email already exists').should('be.visible');
  });
});
