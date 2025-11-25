class CheckoutCompletePage {
  assertLoaded() {
    cy.url().should('include', '/checkout-complete.html');
    cy.contains('Thank you for your order!').should('be.visible');
  }

  completeHeader() {
    return cy.get('[data-test="complete-header"]');
  }

  backHome() {
    cy.get('[data-test="back-to-products"]').click();
  }
}

export default CheckoutCompletePage;
