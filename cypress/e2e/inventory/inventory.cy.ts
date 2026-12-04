import { seedState } from "../../../src/data/seed";
import { dispense, readState } from "../../support/workflows";

describe("inventory", () => {
  it("does not allow a dispense from an empty slot", () => {
    const state = structuredClone(seedState);
    state.devices[0].slots[0].quantity = 0;
    cy.visitWithState(state);
    cy.byTestId("slot-A1").should("contain", "0 IN STOCK");
    cy.byTestId("dispense-button").should("be.disabled");
    cy.contains("This slot is out of stock.").should("be.visible");
    readState().then((saved) => {
      expect(saved.devices[0].slots[0].quantity).to.eq(0);
      expect(saved.transactions).to.have.length(0);
    });
  });

  it("marks the configured low-stock boundary after a successful dispense", () => {
    const state = structuredClone(seedState);
    state.devices[0].slots[0].quantity = 6;
    cy.visitWithState(state);
    dispense("A1");
    cy.byTestId("slot-A1").should("have.class", "low").and("contain", "5 IN STOCK");
    cy.contains("At or below minimum stock").should("be.visible");
  });
});
