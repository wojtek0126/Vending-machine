import { seedState } from "../../../src/data/seed";
import { dispense, readState } from "../../support/workflows";

describe("employee permissions", () => {
  it("records a rejection without changing stock for an unauthorized product", () => {
    cy.visitWithState();
    dispense("B2", "EMP-1001");
    cy.byTestId("dispense-result").should("contain", "NOT AUTHORIZED");
    cy.byTestId("transaction-TX-000001").should("contain", "Rejected");
    cy.byTestId("slot-B2").should("contain", "8 IN STOCK");
    readState().then((state) => expect(state.inventoryMovements).to.have.length(0));
  });

  it("rejects an inactive employee without changing stock", () => {
    const state = structuredClone(seedState);
    state.employees[0].active = false;
    cy.visitWithState(state);
    dispense("A1", "EMP-1001");
    cy.byTestId("dispense-result").should("contain", "EMPLOYEE INACTIVE");
    cy.byTestId("slot-A1").should("contain", "18 IN STOCK");
  });
});
