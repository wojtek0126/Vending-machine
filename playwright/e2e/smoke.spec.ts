import { expect, test } from "../fixtures/app";
import { dispense, readDemoState } from "../fixtures/workflows";

test("PW-01 loads the machine, nine slots and seeded employee identities", async ({ seededPage }) => {
  const page = await seededPage();
  await expect(page.getByRole("heading", { name: "Vending machine" })).toBeVisible();
  await expect(page.locator('[data-testid^="slot-"]')).toHaveCount(9);
  await page.getByTestId("employee-select").selectOption("EMP-1002");
  await expect(page.locator(".employee-summary strong")).toHaveText("Sam Rivera");
});

test("PW-02 authorized dispense applies exactly one local inventory movement", async ({ seededPage }) => {
  const page = await seededPage();
  await dispense(page);
  await expect(page.getByTestId("dispense-result")).toContainText("dispensed successfully");
  await expect(page.getByTestId("slot-A1")).toContainText("17 IN STOCK");
  const state = await readDemoState(page);
  expect(state.transactions[0].status).toBe("Completed");
  expect(state.transactions[0].correlationId).toBe("COR-000001");
  expect(state.inventoryMovements).toHaveLength(1);
  expect(state.inventoryMovements[0].quantity).toBe(-1);
});
