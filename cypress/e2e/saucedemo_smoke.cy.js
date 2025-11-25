/// <reference types="cypress" />

const BASE_URL = 'https://www.saucedemo.com/';

// Helpers reutilizables para no repetir tanto código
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
  before(() => {
    cy.log('Smoke suite - before (set up inicial)');
  });

  beforeEach(() => {
    // Cada test empieza logueando al usuario estándar
    loginStandardUser();
  });

  afterEach(() => {
    cy.log('Smoke suite - afterEach (fin de test)');
  });

  after(() => {
    cy.log('Smoke suite - after (limpieza global)');
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  // 5 TESTS - INVENTORY PAGE
  describe('Inventory Page - Smoke', () => {
    it('INV1 - muestra el título "Products" y la lista de productos', () => {
      cy.get('.title').should('contain.text', 'Products');
      cy.get('.inventory_list').should('be.visible');
    });

    it('INV2 - muestra exactamente 6 productos', () => {
      cy.get('.inventory_list .inventory_item').should('have.length', 6);
    });

    it('INV3 - permite ordenar por precio (low to high)', () => {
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

    it('INV4 - agrega un producto al carrito y muestra el badge con 1', () => {
      cy.get('#add-to-cart-sauce-labs-backpack').click();
      cy.get('.shopping_cart_badge').should('have.text', '1');
    });

    it('INV5 - abre el menú hamburguesa y muestra la opción de logout', () => {
      cy.get('#react-burger-menu-btn').click();
      cy.get('#logout_sidebar_link').should('be.visible');
    });
  });

  // 5 TESTS - CART PAGE
  describe('Cart Page - Smoke', () => {
    beforeEach(() => {
      // Encima del beforeEach global, aquí siempre llegamos a Cart con un ítem
      addBackpackAndGoToCart();
    });

    it('CART1 - muestra el ítem agregado desde inventory', () => {
      cy.get('.cart_item').should('have.length.at.least', 1);
      cy.get('.inventory_item_name').first().should('contain', 'Sauce Labs Backpack');
    });

    it('CART2 - permite eliminar el ítem del carrito', () => {
      cy.get('#remove-sauce-labs-backpack').click();
      cy.get('.cart_item').should('have.length', 0);
      cy.get('.shopping_cart_badge').should('not.exist');
    });

    it('CART3 - muestra el botón Checkout', () => {
      cy.get('#checkout').should('be.visible').and('have.text', 'Checkout');
    });

    it('CART4 - muestra el botón Continue Shopping', () => {
      cy.get('#continue-shopping')
        .should('be.visible')
        .and('have.text', 'Continue Shopping');
    });

    it('CART5 - Continue Shopping vuelve a Inventory', () => {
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

    it('CHK1 - muestra los campos First Name, Last Name y Postal Code', () => {
      cy.get('#first-name').should('be.visible');
      cy.get('#last-name').should('be.visible');
      cy.get('#postal-code').should('be.visible');
    });

    it('CHK2 - muestra error si se hace Continue con todos los campos vacíos', () => {
      cy.get('#continue').click();
      cy.get('.error-message-container').should('be.visible');
    });

    it('CHK3 - muestra error si solo se llena First Name', () => {
      cy.get('#first-name').type('Alex');
      cy.get('#continue').click();
      cy.get('.error-message-container').should('be.visible');
    });

    it('CHK4 - permite avanzar a Overview con datos válidos', () => {
      cy.get('#first-name').type('Alex');
      cy.get('#last-name').type('Tester');
      cy.get('#postal-code').type('97000');
      cy.get('#continue').click();
      cy.url().should('include', '/checkout-step-two.html');
      cy.contains('Checkout: Overview').should('be.visible');
    });

    it('CHK5 - conserva el ítem en el resumen al avanzar', () => {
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

    it('OVW1 - muestra el título Checkout: Overview y el resumen', () => {
      cy.contains('Checkout: Overview').should('be.visible');
      cy.get('.cart_item').should('have.length.at.least', 1);
    });

    it('OVW2 - muestra el total de la compra', () => {
      cy.get('.summary_total_label')
        .should('be.visible')
        .and('contain', 'Total: $');
    });

    it('OVW3 - botón Finish está visible', () => {
      cy.get('#finish').should('be.visible').and('have.text', 'Finish');
    });

    it('OVW4 - botón Cancel está visible', () => {
      cy.get('#cancel').should('be.visible').and('have.text', 'Cancel');
    });

    it('OVW5 - Finish completa la compra y navega a Checkout Complete', () => {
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

    it('COMP1 - muestra mensaje de gracias', () => {
      cy.contains('Thank you for your order!').should('be.visible');
    });

    it('COMP2 - muestra el header de completado', () => {
      cy.get('.complete-header').should('contain', 'Thank you for your order!');
    });

    it('COMP3 - muestra el texto de despacho', () => {
      cy.get('.complete-text').should('be.visible');
    });

    it('COMP4 - botón Back Home está visible', () => {
      cy.get('#back-to-products')
        .should('be.visible')
        .and('have.text', 'Back Home');
    });

    it('COMP5 - Back Home regresa a Inventory', () => {
      cy.get('#back-to-products').click();
      cy.url().should('include', '/inventory.html');
      cy.get('.title').should('contain', 'Products');
    });
  });
});
