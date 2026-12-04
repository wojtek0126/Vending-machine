import { seedState } from "./seed";
import type { DemoState } from "../domain/types";

const STORAGE_KEY = "fieldkit-demo-state-v1";

export function loadDemoState(): DemoState {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (!saved) return structuredClone(seedState);
  const parsed = JSON.parse(saved) as DemoState;
  if (!Array.isArray(parsed.devices) || !Array.isArray(parsed.transactions)) {
    throw new Error("Saved demo data is invalid. Reset it from browser storage before continuing.");
  }
  const devices = parsed.devices.map((device) => ({
    ...device,
    centralSlots: device.centralSlots ?? structuredClone(device.slots),
    faults: device.faults ?? [],
    responseDelayMs: device.responseDelayMs ?? 2000,
  }));
  const existingIds = new Set(devices.map((device) => device.id));
  devices.push(...structuredClone(seedState.devices.filter((device) => !existingIds.has(device.id))));
  return {
    ...parsed,
    devices,
    transactions: parsed.transactions.map((transaction) => ({
      ...transaction,
      slotId: transaction.slotId ?? devices.find((device) => device.id === transaction.deviceId)?.slots.find((slot) => slot.productId === transaction.productId)?.id ?? "UNKNOWN",
    })),
    logs: parsed.logs ?? [],
    nextLogNumber: parsed.nextLogNumber ?? 1,
    nextMovementNumber: parsed.nextMovementNumber ?? 1,
  };
}

export function saveDemoState(state: DemoState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetDemoState(): DemoState {
  window.localStorage.removeItem(STORAGE_KEY);
  return structuredClone(seedState);
}
