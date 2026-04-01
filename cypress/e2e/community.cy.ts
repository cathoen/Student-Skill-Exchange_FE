/// <reference types="cypress" />

describe("Community Page E2E", () => {
  beforeEach(() => {
    // login via API
    cy.request("POST", "http://localhost:8080/api/auth/login", {
      email: "catherineoentoro05@gmail.com",
      password: "12345",
    }).then((res) => {
      // store token to localStorage
      window.localStorage.setItem("token", res.body.token);
      window.localStorage.setItem("userId", res.body.id);
    });

    cy.visit("http://localhost:5173/community");
  });

  it("loads requests from backend", () => {
    // check if shows request
    cy.contains("Spring Boot Framework").should("exist");
  });

  it("opens details modal", () => {
    cy.contains("Details").click();
    cy.get("[data-testid=details-modal]").should("be.visible");
    cy.contains("Requester: Abcdefghijklmnop").should("exist");
  });

  it("offers help successfully", () => {
    cy.contains("Details").click();
    cy.contains("Offer Help").click();

    cy.contains("Are you sure?").should("exist");
    cy.contains("Yes, I'm sure").click();

    // wait the actual backend response
    cy.contains("Help offered successfully").should("exist");
  });
});