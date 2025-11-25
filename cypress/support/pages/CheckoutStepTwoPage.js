class CheckoutStepTwoPage {
  assertLoaded() {
    cy.url().should('include', '/checkout-step-two.html');
    cy.contains('Checkout: Overview').should('be.visible');
  }

  summaryItems() {
    return cy.get('.cart_item');
  }

  totalLabel() {
    return cy.get('[data-test="total-label"]');
  }

  finish() {
    cy.get('[data-test="finish"]').click();
  }

  cancel() {
    cy.get('[data-test="cancel"]').click();
  }
}

export default CheckoutStepTwoPage;
