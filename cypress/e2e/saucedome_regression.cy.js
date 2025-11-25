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
    cy.log('Regression test finalizado');
  });

  after(() => {
    cy.clearCookies();
    cy.clearLocalStorage();
  });

  // 5 TESTS - INVENTORY PAGE (REGRESIÓN)
  describe('Inventory Page - Regression', () => {
    it('INV-R1 - carga correctamente y muestra 6 productos', () => {
      inventoryPage.assertLoaded();
      inventoryPage.inventoryItems().should('have.length', 6);
    });

    it('INV-R2 - agregar backpack actualiza el badge del carrito a 1', () => {
      inventoryPage.addBackpackToCart();
      inventoryPage.cartBadge().should('have.text', '1');
    });

    it('INV-R3 - agregar dos productos actualiza el badge a 2', () => {
      inventoryPage.addBackpackToCart();
      inventoryPage.addBikeLightToCart();
      inventoryPage.cartBadge().should('have.text', '2');
    });

    it('INV-R4 - al ordenar por precio low to high, los precios están en orden ascendente', () => {
      inventoryPage.sortByPriceLowToHigh();
      cy.get('.inventory_item_price').then($prices => {
        const nums = [...$prices].map(el =>
          parseFloat(el.innerText.replace('$', ''))
        );
        const sorted = [...nums].sort((a, b) => a - b);
        expect(nums).to.deep.equal(sorted);
      });
    });

    it('INV-R5 - abrir el carrito desde Inventory navega a Cart Page', () => {
      inventoryPage.addBackpackToCart();
      inventoryPage.openCart();
      cartPage.assertLoaded();
    });
  });

  // 5 TESTS - CART PAGE (REGRESIÓN)
  describe('Cart Page - Regression', () => {
    beforeEach(() => {
      inventoryPage.addBackpackToCart();
      inventoryPage.openCart();
      cartPage.assertLoaded();
    });

    it('CART-R1 - muestra el producto correcto en el carrito', () => {
      cartPage.cartItems().should('have.length', 1);
      cartPage.itemNames().first().should('contain', 'Sauce Labs Backpack');
    });

    it('CART-R2 - el badge del carrito coincide con el número de ítems', () => {
      cartPage.cartItems().its('length').then(len => {
        cartPage.cartBadge().should('have.text', String(len));
      });
    });

    it('CART-R3 - eliminar un ítem actualiza el badge y la lista', () => {
      cartPage.removeBackpack();
      cartPage.cartItems().should('have.length', 0);
      cartPage.cartBadge().should('not.exist');
    });

    it('CART-R4 - Continue Shopping vuelve a Inventory y mantiene el estado de login', () => {
      cartPage.continueShopping();
      inventoryPage.assertLoaded();
    });

    it('CART-R5 - Checkout navega a Checkout Step One', () => {
      cartPage.checkout();
      checkoutStepOnePage.assertLoaded();
    });
  });

  // 5 TESTS - CHECKOUT STEP ONE (REGRESIÓN)
  describe('Checkout Step One - Regression', () => {
    beforeEach(() => {
      inventoryPage.addBackpackToCart();
      inventoryPage.openCart();
      cartPage.checkout();
      checkoutStepOnePage.assertLoaded();
    });

    it('CHK1-R1 - requiere First Name (muestra "Error: First Name is required")', () => {
      checkoutStepOnePage.continue();
      checkoutStepOnePage
        .errorMessage()
        .should('contain.text', 'Error: First Name is required');
    });

    it('CHK1-R2 - requiere Last Name', () => {
      checkoutStepOnePage.fillFirstName('Alex');
      checkoutStepOnePage.continue();
      checkoutStepOnePage
        .errorMessage()
        .should('contain.text', 'Error: Last Name is required');
    });

    it('CHK1-R3 - requiere Postal Code', () => {
      checkoutStepOnePage.fillFirstName('Alex');
      checkoutStepOnePage.fillLastName('Tester');
      checkoutStepOnePage.continue();
      checkoutStepOnePage
        .errorMessage()
        .should('contain.text', 'Error: Postal Code is required');
    });

    it('CHK1-R4 - con datos válidos navega a Checkout Step Two', () => {
      checkoutStepOnePage.fillAllAndContinue('Alex', 'Tester', '97000');
      checkoutStepTwoPage.assertLoaded();
    });

    it('CHK1-R5 - el ítem seleccionado se mantiene al pasar a Overview', () => {
      checkoutStepOnePage.fillAllAndContinue('Alex', 'Tester', '97000');
      checkoutStepTwoPage.summaryItems().should('have.length', 1);
      cy.get('.inventory_item_name').first().should('contain', 'Sauce Labs Backpack');
    });
  });

  // 5 TESTS - CHECKOUT STEP TWO (REGRESIÓN)
  describe('Checkout Step Two - Regression', () => {
    beforeEach(() => {
      // Flujo completo hasta overview
      inventoryPage.addBackpackToCart();
      inventoryPage.openCart();
      cartPage.checkout();
      checkoutStepOnePage.fillAllAndContinue('Alex', 'Tester', '97000');
      checkoutStepTwoPage.assertLoaded();
    });

    it('CHK2-R1 - muestra el resumen de compra con al menos un ítem', () => {
      checkoutStepTwoPage.summaryItems().should('have.length.at.least', 1);
    });

    it('CHK2-R2 - muestra el total de la compra con el label total-label', () => {
      checkoutStepTwoPage
        .totalLabel()
        .should('be.visible')
        .and('contain.text', 'Total: $');
    });

    it('CHK2-R3 - botón Finish finaliza la compra y navega a Checkout Complete', () => {
      checkoutStepTwoPage.finish();
      checkoutCompletePage.assertLoaded();
    });

    it('CHK2-R4 - botón Cancel vuelve al inventario', () => {
      checkoutStepTwoPage.cancel();
      inventoryPage.assertLoaded();
    });

    it('CHK2-R5 - los datos del resumen incluyen el nombre del producto esperado', () => {
      checkoutStepTwoPage.summaryItems().should('have.length', 1);
      cy.get('.inventory_item_name').first().should('contain', 'Sauce Labs Backpack');
    });
  });

  // 5 TESTS - CHECKOUT COMPLETE (REGRESIÓN)
  describe('Checkout Complete - Regression', () => {
    beforeEach(() => {
      // Flujo completo hasta el final
      inventoryPage.addBackpackToCart();
      inventoryPage.openCart();
      cartPage.checkout();
      checkoutStepOnePage.fillAllAndContinue('Alex', 'Tester', '97000');
      checkoutStepTwoPage.finish();
      checkoutCompletePage.assertLoaded();
    });

    it('COMP-R1 - muestra el header de completado con el mensaje de gracias', () => {
      checkoutCompletePage
        .completeHeader()
        .should('contain.text', 'Thank you for your order!');
    });

    it('COMP-R2 - URL incluye checkout-complete.html', () => {
      cy.url().should('include', '/checkout-complete.html');
    });

    it('COMP-R3 - muestra el texto de despacho', () => {
      cy.get('.complete-text').should('be.visible');
    });

    it('COMP-R4 - el botón Back Home está visible y clickeable', () => {
      cy.get('[data-test="back-to-products"]')
        .should('be.visible')
        .and('have.text', 'Back Home');
    });

    it('COMP-R5 - Back Home regresa a Inventory Page', () => {
      checkoutCompletePage.backHome();
      inventoryPage.assertLoaded();
    });
  });
});
