/// <reference types="cypress" />

describe("Login Page E2E", () => {
  beforeEach(() => {
    cy.visit("http://localhost:5173/login");
  });

  it("renders login form correctly", () => {
    cy.get("input#email").should("exist");
    cy.get("input#password").should("exist");
    cy.get("button[type=submit]").should("exist");
  });

  it("shows error if email or password is empty", () => {
    cy.get("button[type=submit]").click();
    cy.contains("Email is required").should("exist");

    cy.get("input#email").type("test@test.com");
    cy.get("button[type=submit]").click();
    cy.contains("Password is required").should("exist");
  });

  it("shows error if email format is invalid", () => {
    cy.get("input#email").type("invalid-email");
    cy.get("input#password").type("12345");
    cy.get("button[type=submit]").click();
    cy.contains("Invalid email format").should("exist");
  });

  it("logs in successfully with valid credentials", () => {
    const email = "catherineoentoro05@gmail.com";
    const password = "12345";

    cy.get("input#email").type(email);
    cy.get("input#password").type(password);
    cy.get("button[type=submit]").click();

    cy.url().should("include", "/home");

    cy.window().then((win) => {
      expect(win.localStorage.getItem("token")).to.exist;
      expect(win.localStorage.getItem("userId")).to.exist;
    });
  });

  it("shows error with wrong credentials", () => {
    cy.get("input#email").type("wrong@test.com");
    cy.get("input#password").type("wrongpass");
    cy.get("button[type=submit]").click();

    cy.contains("Invalid email or password").should("exist");
  });
});
