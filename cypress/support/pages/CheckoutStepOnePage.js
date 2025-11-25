class CheckoutStepOnePage {
  assertLoaded() {
    cy.url().should('include', '/checkout-step-one.html');
    cy.contains('Checkout: Your Information').should('be.visible');
  }

  fillFirstName(firstName) {
    cy.get('[data-test="firstName"]').clear().type(firstName);
  }

  fillLastName(lastName) {
    cy.get('[data-test="lastName"]').clear().type(lastName);
  }

  fillPostalCode(postalCode) {
    cy.get('[data-test="postalCode"]').clear().type(postalCode);
  }

  continue() {
    cy.get('[data-test="continue"]').click();
  }

  fillAllAndContinue(firstName, lastName, postalCode) {
    this.fillFirstName(firstName);
    this.fillLastName(lastName);
    this.fillPostalCode(postalCode);
    this.continue();
  }

  errorMessage() {
    return cy.get('[data-test="error"]');
  }
}

export default CheckoutStepOnePage;
