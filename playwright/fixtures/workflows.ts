import type { Page } from "@playwright/test";
import type { DemoState } from "../../src/domain/types";

export async function dispense(page: Page, slot = "A1", employee = "EMP-1003") {
  await page.getByTestId("employee-select").selectOption(employee);
  await page.getByTestId(`slot-${slot}`).click();
  await page.getByTestId("dispense-button").click();
}

export async function readDemoState(page: Page): Promise<DemoState> {
  return page.evaluate(() => JSON.parse(localStorage.getItem("fieldkit-demo-state-v1") ?? "null") as DemoState);
}

export async function openAdmin(page: Page, section: string) {
  await page.getByTestId(`admin-${section}`).click();
}
