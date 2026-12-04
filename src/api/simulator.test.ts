import { describe, expect, it } from "vitest";
import { seedState } from "../data/seed";
import { adjustStock, beginDispense, finishDispense, reconcileTransaction, refillSlot, setDeviceStatus, setFault, synchronize, updateSlot } from "./simulator";

const date = new Date("2026-12-04T10:00:00Z");
const deviceId = "VM-PLANT-001";
const start = (state = structuredClone(seedState)) => beginDispense(state, "EMP-1003", deviceId, "A1", date);

describe("simulated device API", () => {
  it("keeps device inventory independent and synchronizes central stock explicitly", () => {
    const request = start();
    const completed = finishDispense(request.state, request.transaction.id, date);
    expect(completed.devices[0].slots[0].quantity).toBe(17);
    expect(completed.devices[0].centralSlots[0].quantity).toBe(18);
    expect(completed.devices[1].slots[0].quantity).toBe(18);
    const synced = synchronize(completed, deviceId, date);
    expect(synced.devices[0].centralSlots[0].quantity).toBe(17);
  });

  it.each(["lost-confirmation", "connection-lost", "sensor", "restart"] as const)(
    "marks %s for reconciliation without dispensing twice",
    (fault) => {
      const state = setFault(structuredClone(seedState), deviceId, fault, "once", date);
      const request = start(state);
      const completed = finishDispense(request.state, request.transaction.id, date);
      expect(completed.transactions[0].status).toBe("Awaiting reconciliation");
      expect(completed.devices[0].slots[0].quantity).toBe(17);
      const repeated = finishDispense(completed, request.transaction.id, date);
      const reconciled = reconcileTransaction(repeated, request.transaction.id, date);
      expect(reconciled.transactions[0].status).toBe("Completed");
      expect(reconciled.devices[0].slots[0].quantity).toBe(17);
      expect(reconciled.inventoryMovements).toHaveLength(1);
    },
  );

  it.each(["motor", "jam"] as const)("fails %s without stock change", (fault) => {
    const state = setFault(structuredClone(seedState), deviceId, fault, "once", date);
    const request = start(state);
    const failed = finishDispense(request.state, request.transaction.id, date);
    expect(failed.transactions[0].status).toBe("Failed");
    expect(failed.devices[0].slots[0].quantity).toBe(18);
    expect(failed.inventoryMovements).toHaveLength(0);
  });

  it("simulates a duplicate completion idempotently and logs it", () => {
    const state = setFault(structuredClone(seedState), deviceId, "duplicate", "once", date);
    const request = start(state);
    const completed = finishDispense(request.state, request.transaction.id, date);
    expect(completed.devices[0].slots[0].quantity).toBe(17);
    expect(completed.inventoryMovements).toHaveLength(1);
    expect(completed.logs.some((item) => item.message.includes("Duplicate completion ignored"))).toBe(true);
  });

  it("preserves discrepancy on one-time synchronization failure", () => {
    const state = refillSlot(structuredClone(seedState), deviceId, "A1", 1, date);
    const faulty = setFault(state, deviceId, "sync-failure", "once", date);
    const failed = synchronize(faulty, deviceId, date);
    expect(failed.devices[0].centralSlots[0].quantity).toBe(18);
    expect(failed.logs[0].level).toBe("ERROR");
    expect(synchronize(failed, deviceId, date).devices[0].centralSlots[0].quantity).toBe(19);
  });

  it.each(["offline", "empty-slot", "http-500", "http-503", "invalid-response", "incompatible-version"] as const)(
    "surfaces %s without inventory deduction and consumes one-time fault",
    (fault) => {
      const state = setFault(structuredClone(seedState), deviceId, fault, "once", date);
      const request = start(state);
      expect(["Rejected", "Failed"]).toContain(request.transaction.status);
      expect(request.state.devices[0].slots[0].quantity).toBe(18);
      expect(request.state.devices[0].faults).toHaveLength(0);
    },
  );

  it("fails safely if the device goes offline before physical dispensing", () => {
    const request = start();
    const offline = setDeviceStatus(request.state, deviceId, "Offline", date);
    const result = finishDispense(offline, request.transaction.id, date);
    expect(result.transactions[0].status).toBe("Failed");
    expect(result.transactions[0].errorCode).toBe("DEVICE_UNAVAILABLE");
    expect(result.devices[0].slots[0].quantity).toBe(18);
  });

  it("keeps persistent faults scoped to their device and consumes only triggered faults", () => {
    const state = setFault(structuredClone(seedState), deviceId, "http-503", "persistent", date);
    const first = start(state);
    const second = start(first.state);
    expect(first.transaction.errorCode).toBe("HTTP_503");
    expect(second.transaction.errorCode).toBe("HTTP_503");
    const otherDevice = beginDispense(second.state, "EMP-1003", "VM-PLANT-002", "A1", date);
    expect(otherDevice.transaction.status).toBe("Processing");
  });

  it("uses the configured delay and consumes a one-time delay fault", () => {
    const state = setFault(structuredClone(seedState), deviceId, "delay", "once", date);
    const request = start(state);
    expect(request.delayMs).toBe(3400);
    expect(request.state.devices[0].faults).toHaveLength(0);
    expect(request.state.logs.some((item) => item.message.includes("2000 ms"))).toBe(true);
  });

  it("reserves an employee's remaining allowance while a transaction is processing", () => {
    const state = structuredClone(seedState);
    state.employees[2].dailyLimit = 1;
    const first = start(state);
    const second = beginDispense(first.state, "EMP-1003", "VM-PLANT-002", "A1", date);
    expect(second.transaction.status).toBe("Rejected");
    expect(second.transaction.errorCode).toBe("DAILY_LIMIT_REACHED");
    expect(second.state.devices[1].slots[0].quantity).toBe(18);
  });

  it("rejects invalid stock adjustments and only permits reassignment after emptying a slot", () => {
    const state = structuredClone(seedState);
    expect(() => adjustStock(state, deviceId, "A1", -1, date)).toThrow();
    expect(() => refillSlot(state, deviceId, "A1", 13, date)).toThrow();
    expect(() => updateSlot(state, deviceId, "A1", "glasses", 5, date)).toThrow();
    const emptied = adjustStock(state, deviceId, "A1", 0, date);
    const reassigned = updateSlot(emptied, deviceId, "A1", "glasses", 5, date);
    expect(reassigned.devices[0].slots[0].productId).toBe("glasses");
    expect(reassigned.inventoryMovements[0].quantity).toBe(-18);
  });
});
