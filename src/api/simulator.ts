import { completeDispense, requestDispense } from "../domain/vending";
import type { DemoState, Device, DeviceFault, Employee, FaultKind, MachineSlot, Product, SystemLog, Transaction } from "../domain/types";

export const faultLabels: Record<FaultKind, string> = {
  "offline": "Device offline before dispensing",
  "connection-lost": "Connection lost during dispensing",
  "empty-slot": "Empty product slot",
  "motor": "Motor malfunction",
  "jam": "Product jam",
  "sensor": "Sensor failure",
  "delay": "Delayed API response",
  "http-500": "Simulated HTTP 500",
  "http-503": "Simulated HTTP 503",
  "duplicate": "Duplicate transaction request",
  "lost-confirmation": "Lost transaction confirmation",
  "sync-failure": "Inventory synchronization failure",
  "invalid-response": "Invalid response data",
  "restart": "Device restart during transaction",
  "incompatible-version": "Software version incompatibility",
};

function log(state: DemoState, level: SystemLog["level"], message: string, deviceId?: string, correlationId?: string, time = new Date()): DemoState {
  return {
    ...state,
    nextLogNumber: state.nextLogNumber + 1,
    logs: [{
      id: `LOG-${String(state.nextLogNumber).padStart(6, "0")}`,
      timestamp: time.toISOString(), level, message, deviceId, correlationId,
    }, ...state.logs],
  };
}

function deviceFor(state: DemoState, id: string): Device {
  const device = state.devices.find((item) => item.id === id);
  if (!device) throw new Error(`Device ${id} not found.`);
  return device;
}

function replaceDevice(state: DemoState, updated: Device): DemoState {
  return { ...state, devices: state.devices.map((device) => device.id === updated.id ? updated : device) };
}

function consumeFault(state: DemoState, deviceId: string, kinds: FaultKind[]): { state: DemoState; fault?: DeviceFault } {
  const device = deviceFor(state, deviceId);
  const fault = kinds.map((kind) => device.faults.find((item) => item.kind === kind)).find(Boolean);
  if (!fault) return { state };
  const next = fault.mode === "once"
    ? replaceDevice(state, { ...device, faults: device.faults.filter((item) => item.kind !== fault.kind) })
    : state;
  return { state: next, fault };
}

function replaceTransaction(state: DemoState, transaction: Transaction): DemoState {
  return { ...state, transactions: state.transactions.map((item) => item.id === transaction.id ? transaction : item) };
}

export function beginDispense(state: DemoState, employeeId: string, deviceId: string, slotId: string, time = new Date()): { state: DemoState; transaction: Transaction; delayMs: number } {
  const device = deviceFor(state, deviceId);
  const requested = requestDispense(state, employeeId, slotId, time, deviceId);
  let next = requested.state;
  let transaction = requested.transaction;
  let delayMs = 1400;
  if (transaction.status === "Processing") {
    const pre = consumeFault(next, deviceId, ["offline", "empty-slot", "http-500", "http-503", "invalid-response", "incompatible-version"]);
    next = pre.state;
    if (pre.fault) {
      const code: Record<string, string> = {
        offline: "DEVICE_UNAVAILABLE", "empty-slot": "OUT_OF_STOCK",
        "http-500": "HTTP_500", "http-503": "HTTP_503",
        "invalid-response": "INVALID_RESPONSE", "incompatible-version": "VERSION_INCOMPATIBLE",
      };
      transaction = { ...transaction, status: pre.fault.kind === "offline" || pre.fault.kind === "empty-slot" ? "Rejected" : "Failed", errorCode: code[pre.fault.kind] };
      next = replaceTransaction(next, transaction);
    } else {
      const delay = consumeFault(next, deviceId, ["delay"]);
      next = delay.state;
      if (delay.fault) {
        delayMs += device.responseDelayMs;
        next = log(next, "WARNING", `Simulated response delay: ${device.responseDelayMs} ms.`, deviceId, transaction.correlationId, time);
      }
    }
  }
  next = log(next, transaction.status === "Processing" ? "INFO" : "WARNING", `Dispense ${transaction.status.toLowerCase()}${transaction.errorCode ? `: ${transaction.errorCode}` : ""}.`, deviceId, transaction.correlationId, time);
  return { state: next, transaction, delayMs };
}

export function finishDispense(state: DemoState, transactionId: string, time = new Date()): DemoState {
  const transaction = state.transactions.find((item) => item.id === transactionId);
  if (!transaction || transaction.status !== "Processing") return state;
  const { deviceId, correlationId } = transaction;
  if (deviceFor(state, deviceId).connectivity !== "Online") {
    const failed = replaceTransaction(state, { ...transaction, status: "Failed", errorCode: "DEVICE_UNAVAILABLE" });
    return log(failed, "ERROR", "Device unavailable before simulated physical dispense; no stock deducted.", deviceId, correlationId, time);
  }
  const fault = consumeFault(state, deviceId, ["motor", "jam", "sensor", "connection-lost", "lost-confirmation", "restart", "duplicate"]);
  let next = fault.state;
  if (fault.fault?.kind === "motor" || fault.fault?.kind === "jam") {
    const code = fault.fault.kind === "motor" ? "MOTOR_MALFUNCTION" : "PRODUCT_JAM";
    next = replaceTransaction(next, { ...transaction, status: "Failed", errorCode: code });
    return log(next, "ERROR", `Dispense failed: ${code}. No item was dispensed.`, deviceId, correlationId, time);
  }
  next = completeDispense(next, transactionId, time);
  const completed = next.transactions.find((item) => item.id === transactionId)!;
  if (completed.status !== "Completed") {
    return log(next, "ERROR", `Dispense failed: ${completed.errorCode ?? "UNKNOWN"}.`, deviceId, correlationId, time);
  }
  if (fault.fault && ["sensor", "connection-lost", "lost-confirmation", "restart"].includes(fault.fault.kind)) {
    const code = fault.fault.kind.toUpperCase().replaceAll("-", "_");
    next = replaceTransaction(next, { ...completed, status: "Awaiting reconciliation", errorCode: code });
    if (fault.fault.kind === "connection-lost" || fault.fault.kind === "restart") {
      const device = deviceFor(next, deviceId);
      next = replaceDevice(next, { ...device, connectivity: fault.fault.kind === "connection-lost" ? "Offline" : "Error" });
    }
    return log(next, "ERROR", `Physical dispense recorded; confirmation uncertain (${code}). Manual reconciliation required.`, deviceId, correlationId, time);
  }
  if (fault.fault?.kind === "duplicate") {
    next = completeDispense(next, transactionId, time);
    next = log(next, "WARNING", "Duplicate completion ignored; inventory was applied once.", deviceId, correlationId, time);
  }
  return log(next, "INFO", "Dispense completed; central inventory awaits synchronization.", deviceId, correlationId, time);
}

export function reconcileTransaction(state: DemoState, transactionId: string, time = new Date()): DemoState {
  const transaction = state.transactions.find((item) => item.id === transactionId);
  if (!transaction || transaction.status !== "Awaiting reconciliation" || !transaction.inventoryApplied) {
    throw new Error("Only a physically dispensed transaction awaiting reconciliation can be confirmed.");
  }
  const next = replaceTransaction(state, { ...transaction, status: "Completed", errorCode: undefined });
  return log(next, "INFO", "Operator confirmed physical dispense; no additional stock deducted.", transaction.deviceId, transaction.correlationId, time);
}

export function setFault(state: DemoState, deviceId: string, kind: FaultKind, mode: DeviceFault["mode"] | "clear", time = new Date()): DemoState {
  const device = deviceFor(state, deviceId);
  const faults = device.faults.filter((item) => item.kind !== kind);
  if (mode !== "clear") faults.push({ kind, mode });
  return log(replaceDevice(state, { ...device, faults }), "WARNING", `Fault ${kind}: ${mode}.`, deviceId, undefined, time);
}

export function setDeviceStatus(state: DemoState, deviceId: string, connectivity: Device["connectivity"], time = new Date()): DemoState {
  const device = deviceFor(state, deviceId);
  return log(replaceDevice(state, { ...device, connectivity }), "WARNING", `Device status set to ${connectivity}.`, deviceId, undefined, time);
}

export function setResponseDelay(state: DemoState, deviceId: string, delayMs: number, time = new Date()): DemoState {
  if (!Number.isInteger(delayMs) || delayMs < 0 || delayMs > 30000) throw new Error("Response delay must be an integer between 0 and 30000 ms.");
  const device = deviceFor(state, deviceId);
  return log(replaceDevice(state, { ...device, responseDelayMs: delayMs }), "INFO", `Response delay set to ${delayMs} ms.`, deviceId, undefined, time);
}

export function synchronize(state: DemoState, deviceId: string, time = new Date()): DemoState {
  const device = deviceFor(state, deviceId);
  if (device.connectivity !== "Online") return log(state, "ERROR", "Synchronization failed: device is not online.", deviceId, undefined, time);
  const fault = consumeFault(state, deviceId, ["sync-failure"]);
  if (fault.fault) return log(fault.state, "ERROR", "Simulated inventory synchronization failure; discrepancy remains.", deviceId, undefined, time);
  const current = deviceFor(fault.state, deviceId);
  return log(replaceDevice(fault.state, { ...current, centralSlots: structuredClone(current.slots), lastSynchronizedAt: time.toISOString() }), "INFO", "Device inventory synchronized to central inventory.", deviceId, undefined, time);
}

export function refillSlot(state: DemoState, deviceId: string, slotId: string, quantity: number, time = new Date()): DemoState {
  if (!Number.isInteger(quantity) || quantity <= 0) throw new Error("Refill quantity must be a positive whole number.");
  const device = deviceFor(state, deviceId);
  const slot = device.slots.find((item) => item.id === slotId);
  if (!slot) throw new Error("Slot not found.");
  if (slot.quantity + quantity > slot.capacity) throw new Error("Refill exceeds slot capacity.");
  const updated = { ...device, slots: device.slots.map((item) => item.id === slotId ? { ...item, quantity: item.quantity + quantity } : item) };
  const next = replaceDevice(state, updated);
  return log({
    ...next,
    nextMovementNumber: next.nextMovementNumber + 1,
    inventoryMovements: [{
      id: `REF-${String(next.nextMovementNumber).padStart(6, "0")}`, timestamp: time.toISOString(),
      deviceId, productId: slot.productId, quantity, reason: "Refill",
    }, ...next.inventoryMovements],
  }, "INFO", `Refilled slot ${slotId} by ${quantity}; central inventory awaits synchronization.`, deviceId, undefined, time);
}

export function adjustStock(state: DemoState, deviceId: string, slotId: string, quantity: number, time = new Date()): DemoState {
  const device = deviceFor(state, deviceId);
  const slot = device.slots.find((item) => item.id === slotId);
  if (!slot) throw new Error("Slot not found.");
  if (!Number.isInteger(quantity) || quantity < 0 || quantity > slot.capacity) throw new Error("Stock must be a whole number between zero and capacity.");
  if (state.transactions.some((item) => item.deviceId === deviceId && item.slotId === slotId && item.status === "Processing")) {
    throw new Error("Cannot adjust stock while a dispense is processing.");
  }
  const difference = quantity - slot.quantity;
  if (!difference) throw new Error("Stock quantity is unchanged.");
  const updated = { ...device, slots: device.slots.map((item) => item.id === slotId ? { ...item, quantity } : item) };
  const next = replaceDevice(state, updated);
  return log({
    ...next,
    nextMovementNumber: next.nextMovementNumber + 1,
    inventoryMovements: [{
      id: `ADJ-${String(next.nextMovementNumber).padStart(6, "0")}`, timestamp: time.toISOString(),
      deviceId, productId: slot.productId, quantity: difference, reason: "Adjustment",
    }, ...next.inventoryMovements],
  }, "WARNING", `Adjusted slot ${slotId} by ${difference}; central inventory awaits synchronization.`, deviceId, undefined, time);
}

export function updateSlot(state: DemoState, deviceId: string, slotId: string, productId: string, minimumStock: number, time = new Date()): DemoState {
  const device = deviceFor(state, deviceId);
  const slot = device.slots.find((item) => item.id === slotId);
  if (!slot || !state.products.some((product) => product.id === productId)) throw new Error("Slot or product not found.");
  if (!Number.isInteger(minimumStock) || minimumStock < 0 || minimumStock > slot.capacity) throw new Error("Minimum stock must be between zero and slot capacity.");
  if (slot.productId !== productId && slot.quantity !== 0) throw new Error("Empty the slot before changing its product assignment.");
  const slots: MachineSlot[] = device.slots.map((item) => item.id === slotId ? { ...item, productId, minimumStock } : item);
  return log(replaceDevice(state, { ...device, slots }), "INFO", `Updated slot ${slotId}.`, deviceId, undefined, time);
}

export function saveEmployee(state: DemoState, employee: Employee, time = new Date()): DemoState {
  if (!employee.id.trim() || !employee.name.trim() || !employee.department.trim()) throw new Error("Employee ID, name and department are required.");
  if (![employee.dailyLimit, employee.monthlyLimit].every((value) => Number.isInteger(value) && value >= 0)) throw new Error("Allocation limits must be non-negative whole numbers.");
  if (employee.permittedProductIds.some((id) => !state.products.some((product) => product.id === id))) throw new Error("Employee permissions include an unknown product.");
  const existing = state.employees.some((item) => item.id === employee.id);
  const employees = existing ? state.employees.map((item) => item.id === employee.id ? employee : item) : [...state.employees, employee];
  return log({ ...state, employees }, "INFO", `${existing ? "Updated" : "Created"} employee ${employee.id}.`, undefined, undefined, time);
}

export function saveProduct(state: DemoState, product: Product, time = new Date()): DemoState {
  if (!product.id.trim() || !product.name.trim() || !product.icon.trim()) throw new Error("Product ID, name and icon are required.");
  const existing = state.products.some((item) => item.id === product.id);
  const products = existing ? state.products.map((item) => item.id === product.id ? product : item) : [...state.products, product];
  return log({ ...state, products }, "INFO", `${existing ? "Updated" : "Created"} product ${product.id}.`, undefined, undefined, time);
}
