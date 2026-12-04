import { expect, test } from "../fixtures/app";
import { dispense, readDemoState } from "../fixtures/workflows";
import { seedState } from "../../src/data/seed";

test("PW-06 unauthorized employee request is rejected without inventory change", async ({ seededPage }) => {
  const page = await seededPage();
  await dispense(page, "B2", "EMP-1001");
  await expect(page.getByTestId("dispense-result")).toContainText("NOT AUTHORIZED");
  await expect(page.getByTestId("transaction-TX-000001")).toContainText("Rejected");
  const state = await readDemoState(page);
  expect(state.devices[0].slots[4].quantity).toBe(8);
  expect(state.inventoryMovements).toHaveLength(0);
});

test("PW-15 inactive employee is rejected without inventory change", async ({ seededPage }) => {
  const state = structuredClone(seedState);
  state.employees[0].active = false;
  const page = await seededPage(state);
  await dispense(page, "A1", "EMP-1001");
  await expect(page.getByTestId("dispense-result")).toContainText("EMPLOYEE INACTIVE");
  expect((await readDemoState(page)).devices[0].slots[0].quantity).toBe(18);
});

test("PW-16 daily allocation limit prevents a second authorized dispense", async ({ seededPage }) => {
  const state = structuredClone(seedState);
  state.employees[2].dailyLimit = 1;
  state.transactions.push({
    id: "TX-000099",
    timestamp: new Date().toISOString(),
    employeeId: "EMP-1003",
    deviceId: "VM-PLANT-001",
    productId: "gloves",
    slotId: "A1",
    quantity: 1,
    status: "Completed",
    correlationId: "COR-000099",
    inventoryApplied: true,
  });
  const page = await seededPage(state);
  await dispense(page, "A2");
  await expect(page.getByTestId("dispense-result")).toContainText("DAILY LIMIT REACHED");
  expect((await readDemoState(page)).devices[0].slots[1].quantity).toBe(12);
});
