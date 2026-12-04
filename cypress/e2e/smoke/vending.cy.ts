import { dispense, readState } from "../../support/workflows";

describe("vending smoke", () => {
  beforeEach(() => cy.visitWithState());

  it("loads nine slots and changes the selected employee", () => {
    cy.contains("h1", "Vending").should("be.visible");
    cy.get('[data-testid^="slot-"]').should("have.length", 9);
    cy.byTestId("employee-select").select("EMP-1002").should("have.value", "EMP-1002");
    cy.contains(".employee-summary strong", "Sam Rivera").should("be.visible");
    cy.byTestId("slot-A1").should("contain", "18 IN STOCK");
  });

  it("dispenses an authorized item and records a completed transaction", () => {
    dispense("A1");
    cy.byTestId("dispense-result").should("contain", "dispensed successfully");
    cy.byTestId("slot-A1").should("contain", "17 IN STOCK");
    cy.byTestId("transaction-TX-000001").should("contain", "Completed");
    readState().then((state) => {
      expect(state.transactions[0].correlationId).to.eq("COR-000001");
      expect(state.inventoryMovements).to.have.length(1);
      expect(state.inventoryMovements[0].quantity).to.eq(-1);
    });
  });
});
