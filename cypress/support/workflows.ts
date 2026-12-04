export function dispense(slot: string, employee = "EMP-1003") {
  cy.byTestId("employee-select").select(employee);
  cy.byTestId(`slot-${slot}`).click();
  cy.byTestId("dispense-button").click();
}

export function readState() {
  return cy.window().its("localStorage").invoke("getItem", "fieldkit-demo-state-v1").should("be.a", "string").then((value) => JSON.parse(value!));
}
