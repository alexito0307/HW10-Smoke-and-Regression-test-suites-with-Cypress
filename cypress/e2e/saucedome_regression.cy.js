/// <reference types="cypress" />

import LoginPage from '../support/pages/LoginPage';
import InventoryPage from '../support/pages/InventoryPage';
import CartPage from '../support/pages/CartPage';
import CheckoutStepOnePage from '../support/pages/CheckoutStepOnePage';
import CheckoutStepTwoPage from '../support/pages/CheckoutStepTwoPage';
import CheckoutCompletePage from '../support/pages/CheckoutCompletePage';

describe('Saucedemo - Regression suite (POM + data-test)', () => {
  let loginPage;
  let inventoryPage;
  let cartPage;
  let checkoutStepOnePage;
  let checkoutStepTwoPage;
  let checkoutCompletePage;

  before(() => {
    loginPage = new LoginPage();
    inventoryPage = new InventoryPage();
    cartPage = new CartPage();
    checkoutStepOnePage = new CheckoutStepOnePage();
    checkoutStepTwoPage = new CheckoutStepTwoPage();
    checkoutCompletePage = new CheckoutCompletePage();
  });

  beforeEach(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
    loginPage.loginAsStandardUser();
    loginPage.assertOnInventoryPage();
  });

  afterEach(() => {
    cy.log('Regression test finished');
  });

  after(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  // 5 TESTS - INVENTORY PAGE (REGRESSION)
  describe('Inventory Page - Regression', () => {
    it('INV-R1 - loads correctly and shows 6 products', () => {
      inventoryPage.assertLoaded();
      inventoryPage.inventoryItems().should('have.length', 6);
    });

    it('INV-R2 - adding backpack updates cart badge to 1', () => {
      inventoryPage.addBackpackToCart();
      inventoryPage.cartBadge().should('have.text', '1');
    });

    it('INV-R3 - adding two products updates cart badge to 2', () => {
      inventoryPage.addBackpackToCart();
      inventoryPage.addBikeLightToCart();
      inventoryPage.cartBadge().should('have.text', '2');
    });

    it('INV-R4 - sorting by price low to high shows prices in ascending order', () => {
      inventoryPage.sortByPriceLowToHigh();
      cy.get('.inventory_item_price').then($prices => {
        const nums = [...$prices].map(el =>
          parseFloat(el.innerText.replace('$', ''))
        );
        const sorted = [...nums].sort((a, b) => a - b);
        expect(nums).to.deep.equal(sorted);
      });
    });

    it('INV-R5 - opening the cart from Inventory navigates to Cart Page', () => {
      inventoryPage.addBackpackToCart();
      inventoryPage.openCart();
      cartPage.assertLoaded();
    });
  });

  // 5 TESTS - CART PAGE (REGRESSION)
  describe('Cart Page - Regression', () => {
    beforeEach(() => {
      inventoryPage.addBackpackToCart();
      inventoryPage.openCart();
      cartPage.assertLoaded();
    });

    it('CART-R1 - shows the correct product in the cart', () => {
      cartPage.cartItems().should('have.length', 1);
      cartPage.itemNames().first().should('contain', 'Sauce Labs Backpack');
    });

    it('CART-R2 - cart badge matches the number of items', () => {
      cartPage.cartItems().its('length').then(len => {
        cartPage.cartBadge().should('have.text', String(len));
      });
    });

    it('CART-R3 - removing an item updates badge and list', () => {
      cartPage.removeBackpack();
      cartPage.cartItems().should('have.length', 0);
      cartPage.cartBadge().should('not.exist');
    });

    it('CART-R4 - Continue Shopping goes back to Inventory and keeps login state', () => {
      cartPage.continueShopping();
      inventoryPage.assertLoaded();
    });

    it('CART-R5 - Checkout navigates to Checkout Step One', () => {
      cartPage.checkout();
      checkoutStepOnePage.assertLoaded();
    });
  });

  // 5 TESTS - CHECKOUT STEP ONE (REGRESSION)
  describe('Checkout Step One - Regression', () => {
    beforeEach(() => {
      inventoryPage.addBackpackToCart();
      inventoryPage.openCart();
      cartPage.checkout();
      checkoutStepOnePage.assertLoaded();
    });

    it('CHK1-R1 - requires First Name (shows "Error: First Name is required")', () => {
      checkoutStepOnePage.continue();
      checkoutStepOnePage
        .errorMessage()
        .should('contain.text', 'Error: First Name is required');
    });

    it('CHK1-R2 - requires Last Name', () => {
      checkoutStepOnePage.fillFirstName('Alex');
      checkoutStepOnePage.continue();
      checkoutStepOnePage
        .errorMessage()
        .should('contain.text', 'Error: Last Name is required');
    });

    it('CHK1-R3 - requires Postal Code', () => {
      checkoutStepOnePage.fillFirstName('Alex');
      checkoutStepOnePage.fillLastName('Tester');
      checkoutStepOnePage.continue();
      checkoutStepOnePage
        .errorMessage()
        .should('contain.text', 'Error: Postal Code is required');
    });

    it('CHK1-R4 - with valid data navigates to Checkout Step Two', () => {
      checkoutStepOnePage.fillAllAndContinue('Alex', 'Tester', '97000');
      checkoutStepTwoPage.assertLoaded();
    });

    it('CHK1-R5 - selected item is kept when moving to Overview', () => {
      checkoutStepOnePage.fillAllAndContinue('Alex', 'Tester', '97000');
      checkoutStepTwoPage.summaryItems().should('have.length', 1);
      cy.get('.inventory_item_name').first().should('contain', 'Sauce Labs Backpack');
    });
  });

  // 5 TESTS - CHECKOUT STEP TWO (REGRESSION)
  describe('Checkout Step Two - Regression', () => {
    beforeEach(() => {
      inventoryPage.addBackpackToCart();
      inventoryPage.openCart();
      cartPage.checkout();
      checkoutStepOnePage.fillAllAndContinue('Alex', 'Tester', '97000');
      checkoutStepTwoPage.assertLoaded();
    });

    it('CHK2-R1 - shows the order summary with at least one item', () => {
      checkoutStepTwoPage.summaryItems().should('have.length.at.least', 1);
    });

    it('CHK2-R2 - shows the total amount with the total label', () => {
      checkoutStepTwoPage
        .totalLabel()
        .should('be.visible')
        .and('contain.text', 'Total: $');
    });

    it('CHK2-R3 - Finish button completes the purchase and navigates to Checkout Complete', () => {
      checkoutStepTwoPage.finish();
      checkoutCompletePage.assertLoaded();
    });

    it('CHK2-R4 - Cancel button goes back to Inventory', () => {
      checkoutStepTwoPage.cancel();
      inventoryPage.assertLoaded();
    });

    it('CHK2-R5 - summary data includes the expected product name', () => {
      checkoutStepTwoPage.summaryItems().should('have.length', 1);
      cy.get('.inventory_item_name').first().should('contain', 'Sauce Labs Backpack');
    });
  });

  // 5 TESTS - CHECKOUT COMPLETE (REGRESSION)
  describe('Checkout Complete - Regression', () => {
    beforeEach(() => {
      inventoryPage.addBackpackToCart();
      inventoryPage.openCart();
      cartPage.checkout();
      checkoutStepOnePage.fillAllAndContinue('Alex', 'Tester', '97000');
      checkoutStepTwoPage.finish();
      checkoutCompletePage.assertLoaded();
    });

    it('COMP-R1 - shows the completed header with thank you message', () => {
      checkoutCompletePage
        .completeHeader()
        .should('contain.text', 'Thank you for your order!');
    });

    it('COMP-R2 - URL includes checkout-complete.html', () => {
      cy.url().should('include', '/checkout-complete.html');
    });

    it('COMP-R3 - shows the dispatch text', () => {
      cy.get('.complete-text').should('be.visible');
    });

    it('COMP-R4 - Back Home button is visible and clickable', () => {
      cy.get('[data-test="back-to-products"]')
        .should('be.visible')
        .and('have.text', 'Back Home');
    });

    it('COMP-R5 - Back Home returns to Inventory Page', () => {
      checkoutCompletePage.backHome();
      inventoryPage.assertLoaded();
    });
  });
});
