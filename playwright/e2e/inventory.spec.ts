import { expect, test } from "../fixtures/app";
import { dispense, readDemoState } from "../fixtures/workflows";
import { seedState } from "../../src/data/seed";

test("PW-03 empty slot cannot dispense or create a negative quantity", async ({ seededPage }) => {
  const state = structuredClone(seedState);
  state.devices[0].slots[0].quantity = 0;
  const page = await seededPage(state);
  await expect(page.getByTestId("slot-A1")).toContainText("0 IN STOCK");
  await expect(page.getByTestId("dispense-button")).toBeDisabled();
  await expect(page.getByRole("alert")).toContainText("out of stock");
  const saved = await readDemoState(page);
  expect(saved.devices[0].slots[0].quantity).toBe(0);
  expect(saved.transactions).toHaveLength(0);
});

test("PW-04 crossing the configured minimum stock threshold shows a low-stock warning", async ({ seededPage }) => {
  const state = structuredClone(seedState);
  state.devices[0].slots[0].quantity = 6;
  const page = await seededPage(state);
  await dispense(page);
  await expect(page.getByTestId("slot-A1")).toHaveClass(/low/);
  await expect(page.getByTestId("slot-A1")).toContainText("5 IN STOCK");
  await expect(page.getByText("At or below minimum stock")).toBeVisible();
});

test("PW-05 central inventory changes only after explicit device synchronization", async ({ seededPage }) => {
  const page = await seededPage();
  await dispense(page);
  await expect(page.getByTestId("dispense-result")).toContainText("dispensed successfully");
  await expect.poll(async () => (await readDemoState(page)).devices[0].centralSlots[0].quantity).toBe(18);
  await page.getByTestId("admin-inventory").click();
  await page.getByRole("button", { name: "Synchronize inventory" }).first().click();
  await expect.poll(async () => (await readDemoState(page)).devices[0].centralSlots[0].quantity).toBe(17);
  await expect(page.getByTestId("slot-A1")).toContainText("17 IN STOCK");
});

test("PW-14 refill updates device stock and writes an inventory movement", async ({ seededPage }) => {
  const page = await seededPage();
  await page.getByTestId("admin-inventory").click();
  await page.getByLabel("Quantity").fill("3");
  await page.getByRole("button", { name: "Refill by quantity" }).click();
  const state = await readDemoState(page);
  expect(state.devices[0].slots[0].quantity).toBe(21);
  expect(state.inventoryMovements[0]).toMatchObject({
    quantity: 3,
    reason: "Refill",
    productId: "gloves",
  });
});
