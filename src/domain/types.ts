export type ProductCategory = "PPE" | "Tools" | "Supplies";
export type EmployeeRole = "Operator" | "Technician" | "Supervisor";
export type TransactionStatus =
  | "Pending"
  | "Processing"
  | "Completed"
  | "Rejected"
  | "Failed"
  | "Awaiting reconciliation";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  icon: string;
  description: string;
}

export interface MachineSlot {
  id: string;
  productId: string;
  quantity: number;
  capacity: number;
  minimumStock: number;
}

export interface Employee {
  id: string;
  name: string;
  department: string;
  role: EmployeeRole;
  active: boolean;
  permittedProductIds: string[];
  dailyLimit: number;
  monthlyLimit: number;
  allocationResetAt?: string;
}

export type FaultKind =
  | "offline" | "connection-lost" | "empty-slot" | "motor" | "jam"
  | "sensor" | "delay" | "http-500" | "http-503" | "duplicate"
  | "lost-confirmation" | "sync-failure" | "invalid-response"
  | "restart" | "incompatible-version";

export interface DeviceFault {
  kind: FaultKind;
  mode: "once" | "persistent";
}

export interface Device {
  id: string;
  location: string;
  connectivity: "Online" | "Offline" | "Maintenance" | "Updating" | "Error";
  firmwareVersion: string;
  softwareVersion: string;
  lastSynchronizedAt: string;
  slots: MachineSlot[];
  centralSlots: MachineSlot[];
  faults: DeviceFault[];
  responseDelayMs: number;
}

export interface InventoryMovement {
  id: string;
  timestamp: string;
  deviceId: string;
  productId: string;
  quantity: number;
  reason: "Dispensed" | "Refill" | "Adjustment";
  transactionId?: string;
}

export interface Transaction {
  id: string;
  timestamp: string;
  employeeId: string;
  deviceId: string;
  productId: string;
  slotId: string;
  quantity: number;
  status: TransactionStatus;
  errorCode?: string;
  correlationId: string;
  inventoryApplied: boolean;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  level: "INFO" | "WARNING" | "ERROR";
  message: string;
  deviceId?: string;
  correlationId?: string;
}

export interface DemoState {
  employees: Employee[];
  products: Product[];
  devices: Device[];
  transactions: Transaction[];
  inventoryMovements: InventoryMovement[];
  nextTransactionNumber: number;
  logs: SystemLog[];
  nextLogNumber: number;
  nextMovementNumber: number;
}
