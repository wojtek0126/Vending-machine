import { expect, test } from "../fixtures/app";
import { dispense, readDemoState } from "../fixtures/workflows";

test("PW-07 five devices maintain independent local stock", async ({ seededPage }) => {
  const page = await seededPage();
  await expect(page.getByLabel("VENDING DEVICE").locator("option")).toHaveCount(5);
  await dispense(page, "A1");
  await expect.poll(async () => (await readDemoState(page)).devices[0].slots[0].quantity).toBe(17);
  await page.getByLabel("VENDING DEVICE").selectOption("VM-PLANT-002");
  await expect(page.getByTestId("slot-A1")).toContainText("18 IN STOCK");
  const state = await readDemoState(page);
  expect(state.devices[1].slots[0].quantity).toBe(18);
});

test("PW-08 offline device shows its status and rejects a request without deduction", async ({ seededPage }) => {
  const page = await seededPage();
  await page.getByTestId("admin-fleet").click();
  await page.getByLabel("Device status").selectOption("Offline");
  await page.getByTestId("device-select").selectOption("VM-PLANT-001");
  await expect(page.getByText("DEVICE OFFLINE")).toBeVisible();
  await dispense(page);
  await expect(page.getByTestId("dispense-result")).toContainText("DEVICE UNAVAILABLE");
  expect((await readDemoState(page)).devices[0].slots[0].quantity).toBe(18);
});

test("PW-09 lost confirmation requires reconciliation without dispensing twice", async ({ seededPage }) => {
  const page = await seededPage();
  await page.getByTestId("admin-faults").click();
  await page.getByLabel("Fault").selectOption("lost-confirmation");
  await page.getByRole("button", { name: "Activate fault" }).click();
  await dispense(page);
  await expect(page.getByTestId("dispense-result")).toContainText("Awaiting reconciliation");
  let state = await readDemoState(page);
  expect(state.devices[0].slots[0].quantity).toBe(17);
  expect(state.inventoryMovements).toHaveLength(1);
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByTestId("admin-fleet").click();
  await page.getByRole("button", { name: "Confirm physical dispense" }).click();
  await expect.poll(async () => (await readDemoState(page)).transactions[0].status).toBe("Completed");
  state = await readDemoState(page);
  expect(state.devices[0].slots[0].quantity).toBe(17);
  expect(state.inventoryMovements).toHaveLength(1);
});

test("PW-10 motor malfunction fails visibly and preserves physical stock", async ({ seededPage }) => {
  const page = await seededPage();
  await page.getByTestId("admin-faults").click();
  await page.getByLabel("Fault").selectOption("motor");
  await page.getByRole("button", { name: "Activate fault" }).click();
  await dispense(page);
  await expect(page.getByTestId("dispense-result")).toContainText("MOTOR MALFUNCTION");
  const state = await readDemoState(page);
  expect(state.devices[0].slots[0].quantity).toBe(18);
  expect(state.transactions[0].status).toBe("Failed");
  expect(state.logs.some((entry) => entry.level === "ERROR" && entry.message.includes("MOTOR_MALFUNCTION"))).toBe(true);
});
