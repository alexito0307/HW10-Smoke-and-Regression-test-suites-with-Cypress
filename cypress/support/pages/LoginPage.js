class LoginPage {
  visit() {
    cy.visit('https://www.saucedemo.com/');
  }

  fillUsername(username) {
    cy.get('[data-test="username"]').clear().type(username);
  }

  fillPassword(password) {
    cy.get('[data-test="password"]').clear().type(password, { log: false });
  }

  submit() {
    cy.get('[data-test="login-button"]').click();
  }

  login(username, password) {
    this.visit();
    this.fillUsername(username);
    this.fillPassword(password);
    this.submit();
  }

  loginAsStandardUser() {
    this.login('standard_user', 'secret_sauce');
  }

  assertOnInventoryPage() {
    cy.url().should('include', '/inventory.html');
    cy.get('.inventory_list').should('be.visible');
  }

  assertErrorMessage(expectedText) {
    cy.get('[data-test="error"]')
      .should('be.visible')
      .and('contain', expectedText);
  }
}

export default LoginPage;
