class CartPage {
  assertLoaded() {
    cy.url().should('include', '/cart.html');
    cy.contains('Your Cart').should('be.visible');
  }

  cartItems() {
    return cy.get('.cart_item');
  }

  itemNames() {
    return cy.get('.inventory_item_name');
  }

  checkout() {
    cy.get('[data-test="checkout"]').click();
  }

  continueShopping() {
    cy.get('[data-test="continue-shopping"]').click();
  }

  cartBadge() {
    return cy.get('[data-test="shopping-cart-badge"]');
  }

  removeBackpack() {
    cy.get('[data-test="remove-sauce-labs-backpack"]').click();
  }
}

export default CartPage;
