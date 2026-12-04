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
}

export interface Device {
  id: string;
  location: string;
  connectivity: "Online" | "Offline" | "Maintenance" | "Updating" | "Error";
  firmwareVersion: string;
  softwareVersion: string;
  lastSynchronizedAt: string;
  slots: MachineSlot[];
}

export interface InventoryMovement {
  id: string;
  timestamp: string;
  deviceId: string;
  productId: string;
  quantity: number;
  reason: "Dispensed";
  transactionId: string;
}

export interface Transaction {
  id: string;
  timestamp: string;
  employeeId: string;
  deviceId: string;
  productId: string;
  quantity: number;
  status: TransactionStatus;
  errorCode?: string;
  correlationId: string;
  inventoryApplied: boolean;
}

export interface DemoState {
  employees: Employee[];
  products: Product[];
  devices: Device[];
  transactions: Transaction[];
  inventoryMovements: InventoryMovement[];
  nextTransactionNumber: number;
}
