class InventoryPage {
  assertLoaded() {
    cy.url().should('include', '/inventory.html');
    cy.get('.inventory_list').should('be.visible');
  }

  addBackpackToCart() {
    cy.get('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  }

  addBikeLightToCart() {
    cy.get('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  }

  removeBackpackFromCart() {
    cy.get('[data-test="remove-sauce-labs-backpack"]').click();
  }

  openCart() {
    cy.get('[data-test="shopping-cart-link"]').click();
  }

  sortByPriceLowToHigh() {
    cy.get('[data-test="product-sort-container"]').select('lohi');
  }

  cartBadge() {
    return cy.get('[data-test="shopping-cart-badge"]');
  }

  firstInventoryItem() {
    return cy.get('.inventory_item').first();
  }

  inventoryItems() {
    return cy.get('.inventory_item');
  }
}

export default InventoryPage;
