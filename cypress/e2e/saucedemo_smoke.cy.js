/// <reference types="cypress" />

const BASE_URL = 'https://www.saucedemo.com/';

// Helpers
const loginStandardUser = () => {
  cy.visit(BASE_URL);
  cy.get('#user-name').clear().type('standard_user');
  cy.get('#password').clear().type('secret_sauce');
  cy.get('#login-button').click();
  cy.url().should('include', '/inventory.html');
};

const addBackpackAndGoToCart = () => {
  cy.get('#add-to-cart-sauce-labs-backpack').click();
  cy.get('.shopping_cart_link').click();
  cy.url().should('include', '/cart.html');
};

const goToCheckoutStepOne = () => {
  addBackpackAndGoToCart();
  cy.get('#checkout').click();
  cy.url().should('include', '/checkout-step-one.html');
};

const goToCheckoutStepTwo = () => {
  goToCheckoutStepOne();
  cy.get('#first-name').type('Alex');
  cy.get('#last-name').type('Tester');
  cy.get('#postal-code').type('97000');
  cy.get('#continue').click();
  cy.url().should('include', '/checkout-step-two.html');
};

const completeCheckoutFlow = () => {
  goToCheckoutStepTwo();
  cy.get('#finish').click();
  cy.url().should('include', '/checkout-complete.html');
};

describe('Saucedemo - Smoke suite', () => {
  // Hooksss
  before(() => {
    cy.log('Smoke suite - before (initial setup)');
  });

  beforeEach(() => {
    loginStandardUser();
  });

  afterEach(() => {
    cy.log('Smoke suite - afterEach (end of test)');
  });

  after(() => {
    cy.log('Smoke suite - after (global cleanup)');
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  // 5 TESTS - INVENTORY PAGE
  describe('Inventory Page - Smoke', () => {
    it('INV1 - shows the title "Products" and the product list', () => {
      cy.get('.title').should('contain.text', 'Products');
      cy.get('.inventory_list').should('be.visible');
    });

    it('INV2 - displays exactly 6 products', () => {
      cy.get('.inventory_list .inventory_item').should('have.length', 6);
    });

    it('INV3 - allows sorting by price (low to high)', () => {
      cy.get('.product_sort_container').select('lohi'); // value lohi
      cy.get('.inventory_item_price')
        .then($prices => {
          const nums = [...$prices].map(el =>
            parseFloat(el.innerText.replace('$', ''))
          );
          const sorted = [...nums].sort((a, b) => a - b);
          expect(nums).to.deep.equal(sorted);
        });
    });

    it('INV4 - adds a product to the cart and shows badge with 1', () => {
      cy.get('#add-to-cart-sauce-labs-backpack').click();
      cy.get('.shopping_cart_badge').should('have.text', '1');
    });

    it('INV5 - opens the burger menu and shows logout option', () => {
      cy.get('#react-burger-menu-btn').click();
      cy.get('#logout_sidebar_link').should('be.visible');
    });
  });

  // 5 TESTS - CART PAGE
  describe('Cart Page - Smoke', () => {
    beforeEach(() => {
      addBackpackAndGoToCart();
    });

    it('CART1 - displays the item added from inventory', () => {
      cy.get('.cart_item').should('have.length.at.least', 1);
      cy.get('.inventory_item_name').first().should('contain', 'Sauce Labs Backpack');
    });

    it('CART2 - allows removing the item from the cart', () => {
      cy.get('#remove-sauce-labs-backpack').click();
      cy.get('.cart_item').should('have.length', 0);
      cy.get('.shopping_cart_badge').should('not.exist');
    });

    it('CART3 - displays the Checkout button', () => {
      cy.get('#checkout').should('be.visible').and('have.text', 'Checkout');
    });

    it('CART4 - displays the Continue Shopping button', () => {
      cy.get('#continue-shopping')
        .should('be.visible')
        .and('have.text', 'Continue Shopping');
    });

    it('CART5 - Continue Shopping returns to Inventory', () => {
      cy.get('#continue-shopping').click();
      cy.url().should('include', '/inventory.html');
      cy.get('.title').should('contain', 'Products');
    });
  });

  // 5 TESTS - CHECKOUT STEP ONE
  describe('Checkout Step One - Smoke', () => {
    beforeEach(() => {
      goToCheckoutStepOne();
    });

    it('CHK1 - shows First Name, Last Name and Postal Code fields', () => {
      cy.get('#first-name').should('be.visible');
      cy.get('#last-name').should('be.visible');
      cy.get('#postal-code').should('be.visible');
    });

    it('CHK2 - shows error if Continue is clicked with empty fields', () => {
      cy.get('#continue').click();
      cy.get('.error-message-container').should('be.visible');
    });

    it('CHK3 - shows error if only First Name is filled', () => {
      cy.get('#first-name').type('Alex');
      cy.get('#continue').click();
      cy.get('.error-message-container').should('be.visible');
    });

    it('CHK4 - allows proceeding to Overview with valid data', () => {
      cy.get('#first-name').type('Alex');
      cy.get('#last-name').type('Tester');
      cy.get('#postal-code').type('97000');
      cy.get('#continue').click();
      cy.url().should('include', '/checkout-step-two.html');
      cy.contains('Checkout: Overview').should('be.visible');
    });

    it('CHK5 - keeps the item in the summary when proceeding', () => {
      cy.get('#first-name').type('Alex');
      cy.get('#last-name').type('Tester');
      cy.get('#postal-code').type('97000');
      cy.get('#continue').click();
      cy.get('.cart_item').should('have.length', 1);
      cy.get('.inventory_item_name').first().should('contain', 'Sauce Labs Backpack');
    });
  });

  // 5 TESTS - CHECKOUT STEP TWO (OVERVIEW)
  describe('Checkout Step Two - Smoke', () => {
    beforeEach(() => {
      goToCheckoutStepTwo();
    });

    it('OVW1 - shows Checkout: Overview title and order summary', () => {
      cy.contains('Checkout: Overview').should('be.visible');
      cy.get('.cart_item').should('have.length.at.least', 1);
    });

    it('OVW2 - shows total purchase amount', () => {
      cy.get('.summary_total_label')
        .should('be.visible')
        .and('contain', 'Total: $');
    });

    it('OVW3 - Finish button is visible', () => {
      cy.get('#finish').should('be.visible').and('have.text', 'Finish');
    });

    it('OVW4 - Cancel button is visible', () => {
      cy.get('#cancel').should('be.visible').and('have.text', 'Cancel');
    });

    it('OVW5 - Finish completes purchase and navigates to Checkout Complete', () => {
      cy.get('#finish').click();
      cy.url().should('include', '/checkout-complete.html');
      cy.contains('Thank you for your order!').should('be.visible');
    });
  });

  // 5 TESTS - CHECKOUT COMPLETE
  describe('Checkout Complete - Smoke', () => {
    beforeEach(() => {
      completeCheckoutFlow();
    });

    it('COMP1 - displays thank you message', () => {
      cy.contains('Thank you for your order!').should('be.visible');
    });

    it('COMP2 - displays the completed header', () => {
      cy.get('.complete-header').should('contain', 'Thank you for your order!');
    });

    it('COMP3 - displays the dispatch text', () => {
      cy.get('.complete-text').should('be.visible');
    });

    it('COMP4 - Back Home button is visible', () => {
      cy.get('#back-to-products')
        .should('be.visible')
        .and('have.text', 'Back Home');
    });

    it('COMP5 - Back Home returns to Inventory', () => {
      cy.get('#back-to-products').click();
      cy.url().should('include', '/inventory.html');
      cy.get('.title').should('contain', 'Products');
    });
  });
});
