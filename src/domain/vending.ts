import type { DemoState, Transaction } from "./types";

export interface DispenseResult {
  state: DemoState;
  transaction: Transaction;
}

const createTransactionId = (number: number) =>
  `TX-${String(number).padStart(6, "0")}`;

const countUsage = (
  state: DemoState,
  employeeId: string,
  from: Date,
  until: Date,
) =>
  state.transactions
    .filter(
      (transaction) =>
        transaction.employeeId === employeeId &&
        ["Processing", "Completed", "Awaiting reconciliation"].includes(transaction.status) &&
        new Date(transaction.timestamp) >= from &&
        new Date(transaction.timestamp) <= until,
    )
    .reduce((total, transaction) => total + transaction.quantity, 0);

export function requestDispense(
  state: DemoState,
  employeeId: string,
  slotId: string,
  timestamp = new Date(),
  deviceId = state.devices[0]?.id,
): DispenseResult {
  const device = state.devices.find((candidate) => candidate.id === deviceId);
  const slot = device?.slots.find((candidate) => candidate.id === slotId);
  const product = state.products.find((candidate) => candidate.id === slot?.productId);
  const employee = state.employees.find((candidate) => candidate.id === employeeId);
  const requestedAt = timestamp.toISOString();
  const number = state.nextTransactionNumber;
  const transaction: Transaction = {
    id: createTransactionId(number),
    timestamp: requestedAt,
    employeeId,
    deviceId: device?.id ?? "UNKNOWN",
    productId: slot?.productId ?? "UNKNOWN",
    slotId,
    quantity: 1,
    status: "Processing",
    correlationId: `COR-${String(number).padStart(6, "0")}`,
    inventoryApplied: false,
  };
  let errorCode: string | undefined;

  if (!employee || !employee.active) errorCode = "EMPLOYEE_INACTIVE";
  else if (!device || device.connectivity !== "Online") errorCode = "DEVICE_UNAVAILABLE";
  else if (!slot || !product) errorCode = "SLOT_NOT_FOUND";
  else if (slot.quantity < 1) errorCode = "OUT_OF_STOCK";
  else if (!employee.permittedProductIds.includes(product.id)) errorCode = "NOT_AUTHORIZED";
  else {
    const dayStart = new Date(timestamp);
    dayStart.setHours(0, 0, 0, 0);
    const monthStart = new Date(timestamp.getFullYear(), timestamp.getMonth(), 1);
    if (employee.allocationResetAt) {
      const reset = new Date(employee.allocationResetAt);
      if (reset > dayStart) dayStart.setTime(reset.getTime());
      if (reset > monthStart) monthStart.setTime(reset.getTime());
    }
    const dailyUsage = countUsage(state, employeeId, dayStart, timestamp);
    const monthlyUsage = countUsage(state, employeeId, monthStart, timestamp);
    if (dailyUsage >= employee.dailyLimit) errorCode = "DAILY_LIMIT_REACHED";
    else if (monthlyUsage >= employee.monthlyLimit) errorCode = "MONTHLY_LIMIT_REACHED";
  }

  const finalTransaction = errorCode
    ? { ...transaction, status: "Rejected" as const, errorCode }
    : transaction;
  return {
    state: {
      ...state,
      nextTransactionNumber: number + 1,
      transactions: [finalTransaction, ...state.transactions],
    },
    transaction: finalTransaction,
  };
}

export function completeDispense(
  state: DemoState,
  transactionId: string,
  timestamp = new Date(),
): DemoState {
  const transaction = state.transactions.find((item) => item.id === transactionId);
  if (!transaction || transaction.status !== "Processing" || transaction.inventoryApplied) {
    return state;
  }
  const deviceIndex = state.devices.findIndex((device) => device.id === transaction.deviceId);
  const slotIndex = state.devices[deviceIndex]?.slots.findIndex(
    (slot) => slot.id === transaction.slotId && slot.productId === transaction.productId,
  );
  const slot = state.devices[deviceIndex]?.slots[slotIndex];
  if (!slot || slot.quantity < transaction.quantity) {
    return updateTransaction(state, transactionId, {
      status: "Failed",
      errorCode: "STOCK_CHANGED",
    });
  }

  const devices = state.devices.map((device, index) =>
    index === deviceIndex
      ? {
          ...device,
          slots: device.slots.map((item, index) =>
            index === slotIndex ? { ...item, quantity: item.quantity - 1 } : item,
          ),
        }
      : device,
  );
  const completedAt = timestamp.toISOString();
  const movementId = `MOV-${transaction.id.slice(3)}`;
  return {
    ...state,
    devices,
    transactions: state.transactions.map((item) =>
      item.id === transactionId
        ? { ...item, status: "Completed", timestamp: completedAt, inventoryApplied: true }
        : item,
    ),
    inventoryMovements: [
      {
        id: movementId,
        timestamp: completedAt,
        deviceId: transaction.deviceId,
        productId: transaction.productId,
        quantity: -1,
        reason: "Dispensed",
        transactionId,
      },
      ...state.inventoryMovements,
    ],
  };
}

function updateTransaction(
  state: DemoState,
  transactionId: string,
  update: Partial<Transaction>,
): DemoState {
  return {
    ...state,
    transactions: state.transactions.map((transaction) =>
      transaction.id === transactionId ? { ...transaction, ...update } : transaction,
    ),
  };
}
