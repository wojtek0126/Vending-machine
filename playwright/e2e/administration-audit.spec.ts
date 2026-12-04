import { expect, test } from "../fixtures/app";
import { dispense, readDemoState } from "../fixtures/workflows";

test("PW-11 administrator can create a simulated employee with product permissions", async ({ seededPage }) => {
  const page = await seededPage();
  await page.getByTestId("admin-employees").click();
  await page.getByLabel("Employee ID", { exact: true }).fill("EMP-9001");
  await page.getByLabel("Name", { exact: true }).fill("Taylor Test");
  await page.getByLabel("Department").fill("QA");
  await page.getByLabel("Daily limit").fill("2");
  await page.getByLabel("Monthly limit").fill("10");
  await page.getByRole("group", { name: "Product permissions" }).getByLabel("Safety gloves").check();
  await page.getByRole("button", { name: "Save employee" }).click();
  await expect(page.getByRole("status")).toContainText("Employee saved");
  const state = await readDemoState(page);
  expect(state.employees.find((employee) => employee.id === "EMP-9001")?.permittedProductIds).toEqual(["gloves"]);
  expect(state.logs[0].message).toContain("Created employee EMP-9001");
});

test("PW-12 administrator can add a product and audit records are searchable", async ({ seededPage }) => {
  const page = await seededPage();
  await page.getByTestId("admin-products").click();
  await page.getByLabel("Product ID").fill("test-wipes");
  await page.getByLabel("Name", { exact: true }).fill("Test wipes");
  await page.getByLabel("Icon").fill("🧻");
  await page.getByLabel("Description").fill("QA-created demo product");
  await page.getByRole("button", { name: "Save product" }).click();
  await expect(page.getByRole("status")).toContainText("Product saved");
  await page.getByTestId("admin-logs").click();
  await page.getByLabel("Search").fill("test-wipes");
  await expect(page.getByText(/Created product test-wipes/)).toBeVisible();
});

test("PW-13 transaction history exposes searchable correlation and inventory changes", async ({ seededPage }) => {
  const page = await seededPage();
  await dispense(page);
  await expect(page.getByTestId("dispense-result")).toContainText("dispensed successfully");
  await page.getByTestId("admin-transactions").click();
  await page.getByLabel("Search").fill("COR-000001");
  await expect(page.getByText("COR-000001")).toBeVisible();
  await expect(page.locator("#administration").getByRole("cell", { name: "Completed", exact: true })).toBeVisible();
  const state = await readDemoState(page);
  expect(state.inventoryMovements[0]).toMatchObject({ transactionId: "TX-000001", quantity: -1 });
});

test("PW-17 system logs export as a downloadable CSV", async ({ seededPage }) => {
  const page = await seededPage();
  await page.getByTestId("admin-fleet").click();
  await page.getByRole("button", { name: "Synchronize inventory" }).click();
  await page.getByTestId("admin-logs").click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export CSV" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("logs.csv");
});
