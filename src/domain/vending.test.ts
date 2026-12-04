import { describe, expect, it } from "vitest";
import { seedState } from "../data/seed";
import { completeDispense, requestDispense } from "./vending";

const requestTime = new Date("2026-12-04T10:00:00.000Z");

describe("vending transaction rules", () => {
  it("records unauthorized requests without reducing device inventory", () => {
    const state = structuredClone(seedState);
    const originalQuantity = state.devices[0].slots[4].quantity;

    const result = requestDispense(state, "EMP-1001", "B2", requestTime);

    expect(result.transaction.status).toBe("Rejected");
    expect(result.transaction.errorCode).toBe("NOT_AUTHORIZED");
    expect(result.state.devices[0].slots[4].quantity).toBe(originalQuantity);
    expect(result.state.inventoryMovements).toHaveLength(0);
  });

  it("deducts one unit and records one movement even if completion is repeated", () => {
    const state = structuredClone(seedState);
    const originalQuantity = state.devices[0].slots[0].quantity;
    const requested = requestDispense(state, "EMP-1003", "A1", requestTime);

    const completed = completeDispense(requested.state, requested.transaction.id, requestTime);
    const repeated = completeDispense(completed, requested.transaction.id, requestTime);

    expect(repeated.devices[0].slots[0].quantity).toBe(originalQuantity - 1);
    expect(repeated.inventoryMovements).toHaveLength(1);
    expect(repeated.transactions[0].inventoryApplied).toBe(true);
  });

  it("applies the daily employee allocation limit across different products", () => {
    const state = structuredClone(seedState);
    const supervisor = state.employees.find((employee) => employee.id === "EMP-1003")!;
    supervisor.dailyLimit = 1;
    supervisor.monthlyLimit = 10;

    const first = requestDispense(state, supervisor.id, "A1", requestTime);
    const completed = completeDispense(first.state, first.transaction.id, requestTime);
    const second = requestDispense(
      completed,
      supervisor.id,
      "A2",
      new Date("2026-12-04T11:00:00.000Z"),
    );

    expect(second.transaction.status).toBe("Rejected");
    expect(second.transaction.errorCode).toBe("DAILY_LIMIT_REACHED");
  });

  it("applies the monthly employee allocation limit across different products", () => {
    const state = structuredClone(seedState);
    const supervisor = state.employees.find((employee) => employee.id === "EMP-1003")!;
    supervisor.dailyLimit = 10;
    supervisor.monthlyLimit = 1;

    const first = requestDispense(state, supervisor.id, "A1", requestTime);
    const completed = completeDispense(first.state, first.transaction.id, requestTime);
    const second = requestDispense(
      completed,
      supervisor.id,
      "A2",
      new Date("2026-12-05T11:00:00.000Z"),
    );

    expect(second.transaction.status).toBe("Rejected");
    expect(second.transaction.errorCode).toBe("MONTHLY_LIMIT_REACHED");
  });

  it.each([
    ["inactive employee", (state: typeof seedState) => { state.employees[0].active = false; }, "EMPLOYEE_INACTIVE"],
    ["offline device", (state: typeof seedState) => { state.devices[0].connectivity = "Offline"; }, "DEVICE_UNAVAILABLE"],
    ["empty slot", (state: typeof seedState) => { state.devices[0].slots[0].quantity = 0; }, "OUT_OF_STOCK"],
  ])("rejects an %s without inventory changes", (_scenario, setup, errorCode) => {
    const state = structuredClone(seedState);
    setup(state);
    const originalQuantity = state.devices[0].slots[0].quantity;
    const result = requestDispense(state, "EMP-1001", "A1", requestTime);
    expect(result.transaction.status).toBe("Rejected");
    expect(result.transaction.errorCode).toBe(errorCode);
    expect(result.state.devices[0].slots[0].quantity).toBe(originalQuantity);
    expect(result.state.inventoryMovements).toHaveLength(0);
  });

  it("fails safely when inventory becomes empty before completion", () => {
    const state = structuredClone(seedState);
    state.devices[0].slots[0].quantity = 1;
    const requested = requestDispense(state, "EMP-1001", "A1", requestTime);
    requested.state.devices[0].slots[0].quantity = 0;
    const completed = completeDispense(requested.state, requested.transaction.id, requestTime);
    expect(completed.transactions[0].status).toBe("Failed");
    expect(completed.transactions[0].errorCode).toBe("STOCK_CHANGED");
    expect(completed.devices[0].slots[0].quantity).toBe(0);
    expect(completed.inventoryMovements).toHaveLength(0);
  });
});
