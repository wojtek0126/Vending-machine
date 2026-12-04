import { seedState } from "../../src/data/seed";
import type { DemoState } from "../../src/domain/types";

declare global {
  namespace Cypress {
    interface Chainable {
      visitWithState(state?: DemoState): Chainable<void>;
      byTestId(id: string): Chainable<JQuery<HTMLElement>>;
    }
  }
}

Cypress.Commands.add("visitWithState", (state = structuredClone(seedState)) => {
  cy.visit("/", {
    onBeforeLoad(window) {
      window.localStorage.clear();
      window.localStorage.setItem("fieldkit-demo-state-v1", JSON.stringify(state));
    },
  });
});

Cypress.Commands.add("byTestId", (id) => cy.get(`[data-testid="${id}"]`));

export {};
