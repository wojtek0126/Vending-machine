import { useState } from "react";
import {
  adjustStock, faultLabels, refillSlot, reconcileTransaction, saveEmployee, saveProduct,
  setDeviceStatus, setFault, setResponseDelay, synchronize, updateSlot,
} from "../api/simulator";
import type { DemoState, Device, Employee, FaultKind, Product } from "../domain/types";

type Apply = (operation: (state: DemoState) => DemoState) => void;
type Section = "fleet" | "inventory" | "employees" | "products" | "faults" | "transactions" | "logs";

const blankEmployee = (): Employee => ({
  id: "", name: "", department: "", role: "Operator", active: true,
  permittedProductIds: [], dailyLimit: 5, monthlyLimit: 60,
});
const blankProduct = (): Product => ({ id: "", name: "", category: "PPE", icon: "📦", description: "" });

function download(filename: string, rows: object[], format: "csv" | "json") {
  let contents: string;
  if (format === "json") {
    contents = JSON.stringify(rows, null, 2);
  } else {
    if (!rows.length) throw new Error("There are no records to export.");
    const records = rows as Record<string, unknown>[];
    const fields = Array.from(new Set(records.flatMap((row) => Object.keys(row))));
    const escape = (value: unknown) => {
      let text = value == null ? "" : String(value);
      if (typeof value === "string" && /^[\s]*[=+\-@]/.test(text)) text = `'${text}`;
      return `"${text.replaceAll('"', '""')}"`;
    };
    contents = [fields.map(escape).join(","), ...records.map((row) => fields.map((field) => escape(row[field])).join(","))].join("\r\n");
  }
  const url = URL.createObjectURL(new Blob([contents], { type: format === "json" ? "application/json" : "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}.${format}`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Administration({ state, deviceId, selectDevice, apply }: {
  state: DemoState;
  deviceId: string;
  selectDevice: (id: string) => void;
  apply: Apply;
}) {
  const [section, setSection] = useState<Section>("fleet");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [slotId, setSlotId] = useState("A1");
  const [quantity, setQuantity] = useState(1);
  const [minimum, setMinimum] = useState(5);
  const [productId, setProductId] = useState("gloves");
  const [faultKind, setFaultKind] = useState<FaultKind>("motor");
  const [faultMode, setFaultMode] = useState<"once" | "persistent">("once");
  const [delay, setDelay] = useState(2000);
  const [employee, setEmployee] = useState<Employee>(blankEmployee);
  const [employeeIsNew, setEmployeeIsNew] = useState(true);
  const [product, setProduct] = useState<Product>(blankProduct);
  const [productIsNew, setProductIsNew] = useState(true);
  const [filter, setFilter] = useState("");
  const [logLevel, setLogLevel] = useState("ALL");
  const device = state.devices.find((item) => item.id === deviceId)!;
  const pending = state.transactions.filter((item) => item.deviceId === deviceId && ["Processing", "Awaiting reconciliation"].includes(item.status));
  const selectedSlot = device.slots.find((item) => item.id === slotId);
  const textFilter = filter.toLowerCase();
  const logs = state.logs.filter((item) => (logLevel === "ALL" || item.level === logLevel) && JSON.stringify(item).toLowerCase().includes(textFilter));
  const transactions = state.transactions.filter((item) => JSON.stringify(item).toLowerCase().includes(textFilter));
  const transactionExport = transactions.map((item) => ({
    ...item,
    inventoryChange: state.inventoryMovements.filter((movement) => movement.transactionId === item.id).reduce((sum, movement) => sum + movement.quantity, 0),
  }));
  const run = (operation: (current: DemoState) => DemoState, success: string) => {
    setError("");
    setMessage("");
    try { apply(operation); setMessage(success); }
    catch (exception) { setError(exception instanceof Error ? exception.message : "The operation failed."); }
  };
  const exportRows = (name: string, rows: object[], format: "csv" | "json") => {
    setError("");
    try { download(name, rows, format); }
    catch (exception) { setError(exception instanceof Error ? exception.message : "Export failed."); }
  };

  const sections: [Section, string][] = [["fleet", "Device fleet"], ["inventory", "Inventory"], ["employees", "Employees"], ["products", "Products"], ["faults", "Fault simulator"], ["transactions", "Transactions"], ["logs", "System logs"]];

  return (
    <section className="panel admin-panel" id="administration" aria-labelledby="admin-heading">
      <div className="panel-heading"><div><div className="eyebrow">SIMULATED ADMINISTRATION</div><h2 id="admin-heading">Administration panel</h2></div><span className="slot-count">DEMO ONLY</span></div>
      <nav className="admin-tabs" aria-label="Administration sections">
        {sections.map(([key, label]) => <button key={key} type="button" data-testid={`admin-${key}`} className={section === key ? "active" : ""} aria-pressed={section === key} onClick={() => { setSection(key); setFilter(""); setError(""); setMessage(""); }}>{label}</button>)}
      </nav>
      <div className="admin-content">
        <p>All controls are simulated; no real authentication, hardware, or network API is connected.</p>
        {error && <p className="admin-error" role="alert">{error}</p>}
        {message && <p className="admin-success" role="status">{message}</p>}

        {section === "fleet" && <>
          <h3>Device fleet</h3>
          <div className="table-scroll"><table><thead><tr><th>DEVICE</th><th>LOCATION</th><th>STATUS</th><th>HEALTH</th><th>VERSIONS</th><th>LAST SYNC</th><th>PENDING</th><th>SELECT</th></tr></thead>
            <tbody>{state.devices.map((item) => <tr key={item.id}><td>{item.id}</td><td>{item.location}</td><td>{item.connectivity}</td><td>{item.connectivity !== "Online" ? "Unavailable" : item.faults.length ? "Fault simulation active" : "Healthy"}</td><td>FW {item.firmwareVersion} / SW {item.softwareVersion}</td><td>{new Date(item.lastSynchronizedAt).toLocaleString()}</td><td>{state.transactions.filter((tx) => tx.deviceId === item.id && ["Processing", "Awaiting reconciliation"].includes(tx.status)).length}</td><td><button type="button" onClick={() => selectDevice(item.id)}>{item.id === deviceId ? "Selected" : "Select"}</button></td></tr>)}</tbody></table></div>
          <div className="admin-controls">
            <label>Device status<select value={device.connectivity} onChange={(event) => run((current) => setDeviceStatus(current, deviceId, event.target.value as Device["connectivity"]), "Device status updated.")}>{["Online", "Offline", "Maintenance", "Updating", "Error"].map((item) => <option key={item}>{item}</option>)}</select></label>
            <button type="button" onClick={() => run((current) => synchronize(current, deviceId), "Synchronization attempted; inspect the latest log and inventory comparison.")}>Synchronize inventory</button>
          </div>
          <h4>Pending transactions for {deviceId}</h4>
          {pending.length === 0 ? <p>No pending transactions.</p> : pending.map((tx) => <div className="admin-record" key={tx.id}><span>{tx.id} · {tx.status} · {tx.errorCode ?? "in progress"}</span>{tx.status === "Awaiting reconciliation" && <button type="button" onClick={() => { if (window.confirm("Confirm that the physical item was dispensed? This will not dispense another item.")) run((current) => reconcileTransaction(current, tx.id), "Transaction reconciled without a new dispense."); }}>Confirm physical dispense</button>}</div>)}
          {pending.some((tx) => tx.status === "Processing") && <p>Processing requests left after a browser reload need manual investigation; they are not automatically retried.</p>}
        </>}

        {section === "inventory" && <>
          <h3>Inventory · {deviceId}</h3>
          <p>Device inventory is authoritative for this simulation. Central values change only after a successful synchronization.</p>
          <div className="table-scroll"><table><thead><tr><th>SLOT</th><th>PRODUCT</th><th>DEVICE</th><th>CENTRAL</th><th>THRESHOLD</th><th>STATUS</th></tr></thead><tbody>
            {device.slots.map((slot) => { const central = device.centralSlots.find((item) => item.id === slot.id); return <tr key={slot.id}><td>{slot.id}</td><td>{state.products.find((item) => item.id === slot.productId)?.name}</td><td>{slot.quantity}/{slot.capacity}</td><td>{central?.quantity ?? "—"} {central?.productId !== slot.productId ? "(different product)" : ""}</td><td>{slot.minimumStock}</td><td>{slot.quantity === 0 ? "Out of stock" : slot.quantity <= slot.minimumStock ? "Low stock" : "Available"}{central && (central.quantity !== slot.quantity || central.productId !== slot.productId || central.minimumStock !== slot.minimumStock) ? " · Unsynchronized" : ""}</td></tr>; })}
          </tbody></table></div>
          <div className="admin-controls">
            <label>Slot<select value={slotId} onChange={(event) => { const id = event.target.value; const slot = device.slots.find((item) => item.id === id); setSlotId(id); if (slot) { setProductId(slot.productId); setMinimum(slot.minimumStock); } }}>{device.slots.map((slot) => <option key={slot.id}>{slot.id}</option>)}</select></label>
            <label>Quantity<input type="number" min="0" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} /></label>
            <button type="button" onClick={() => run((current) => refillSlot(current, deviceId, slotId, quantity), "Refill recorded.")}>Refill by quantity</button>
            <button type="button" onClick={() => { if (window.confirm(`Set ${slotId} stock to ${quantity}? This adjustment is logged.`)) run((current) => adjustStock(current, deviceId, slotId, quantity), "Stock adjustment recorded."); }}>Set stock quantity</button>
          </div>
          <div className="admin-controls">
            <label>Assigned product<select value={productId} onChange={(event) => setProductId(event.target.value)}>{state.products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label>Minimum stock<input type="number" min="0" max={selectedSlot?.capacity} value={minimum} onChange={(event) => setMinimum(Number(event.target.value))} /></label>
            <button type="button" onClick={() => run((current) => updateSlot(current, deviceId, slotId, productId, minimum), "Slot configuration updated.")}>Save slot</button>
            <button type="button" onClick={() => run((current) => synchronize(current, deviceId), "Synchronization attempted; inspect logs for the result.")}>Synchronize inventory</button>
          </div>
          <h4>Inventory movements</h4>
          {state.inventoryMovements.length === 0 ? <p>No inventory movements yet.</p> : <div className="table-scroll"><table><thead><tr><th>TIME</th><th>DEVICE</th><th>PRODUCT</th><th>CHANGE</th><th>REASON</th><th>TRANSACTION</th></tr></thead><tbody>{state.inventoryMovements.map((item) => <tr key={item.id}><td>{new Date(item.timestamp).toLocaleString()}</td><td>{item.deviceId}</td><td>{item.productId}</td><td>{item.quantity}</td><td>{item.reason}</td><td>{item.transactionId ?? "—"}</td></tr>)}</tbody></table></div>}
        </>}

        {section === "employees" && <>
          <h3>Employee management</h3>
          <div className="admin-controls"><label>Choose employee<select value={employeeIsNew ? "" : employee.id} onChange={(event) => { const found = state.employees.find((item) => item.id === event.target.value); setEmployee(found ? structuredClone(found) : blankEmployee()); setEmployeeIsNew(!found); }}><option value="">New employee</option>{state.employees.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.id}</option>)}</select></label></div>
          <div className="admin-controls">
            <label>Employee ID<input value={employee.id} disabled={!employeeIsNew} onChange={(event) => setEmployee({ ...employee, id: event.target.value })} /></label>
            <label>Name<input value={employee.name} onChange={(event) => setEmployee({ ...employee, name: event.target.value })} /></label>
            <label>Department<input value={employee.department} onChange={(event) => setEmployee({ ...employee, department: event.target.value })} /></label>
            <label>Role<select value={employee.role} onChange={(event) => setEmployee({ ...employee, role: event.target.value as Employee["role"] })}>{["Operator", "Technician", "Supervisor"].map((role) => <option key={role}>{role}</option>)}</select></label>
            <label>Daily limit<input type="number" min="0" value={employee.dailyLimit} onChange={(event) => setEmployee({ ...employee, dailyLimit: Number(event.target.value) })} /></label>
            <label>Monthly limit<input type="number" min="0" value={employee.monthlyLimit} onChange={(event) => setEmployee({ ...employee, monthlyLimit: Number(event.target.value) })} /></label>
            <label className="check-label"><input type="checkbox" checked={employee.active} onChange={(event) => setEmployee({ ...employee, active: event.target.checked })} /> Active</label>
          </div>
          <fieldset><legend>Product permissions</legend><div className="checkbox-grid">{state.products.map((item) => <label key={item.id} className="check-label"><input type="checkbox" checked={employee.permittedProductIds.includes(item.id)} onChange={(event) => setEmployee({ ...employee, permittedProductIds: event.target.checked ? [...employee.permittedProductIds, item.id] : employee.permittedProductIds.filter((id) => id !== item.id) })} /> {item.name}</label>)}</div></fieldset>
          <div className="admin-controls"><button type="button" onClick={() => {
            const existing = state.employees.find((item) => item.id === employee.id);
            if (existing?.active && !employee.active && !window.confirm(`Deactivate ${employee.name}?`)) return;
            run((current) => { if (employeeIsNew && current.employees.some((item) => item.id === employee.id)) throw new Error("Employee ID already exists."); return saveEmployee(current, employee); }, "Employee saved.");
          }}>Save employee</button>
            {!employeeIsNew && <button type="button" onClick={() => { if (window.confirm(`Reset allocation counters for ${employee.name}?`)) { const updated = { ...employee, allocationResetAt: new Date().toISOString() }; run((current) => saveEmployee(current, updated), "Allocation counters reset."); setEmployee(updated); } }}>Reset allocation counters</button>}</div>
          {!employeeIsNew && <><h4>Employee transaction history</h4>{state.transactions.filter((tx) => tx.employeeId === employee.id).map((tx) => <p key={tx.id}>{tx.id} · {tx.status} · {tx.productId} · {new Date(tx.timestamp).toLocaleString()}</p>)}</>}
        </>}

        {section === "products" && <>
          <h3>Product management</h3>
          <div className="admin-controls"><label>Choose product<select value={productIsNew ? "" : product.id} onChange={(event) => { const found = state.products.find((item) => item.id === event.target.value); setProduct(found ? structuredClone(found) : blankProduct()); setProductIsNew(!found); }}><option value="">New product</option>{state.products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label></div>
          <div className="admin-controls">
            <label>Product ID<input value={product.id} disabled={!productIsNew} onChange={(event) => setProduct({ ...product, id: event.target.value })} /></label>
            <label>Name<input value={product.name} onChange={(event) => setProduct({ ...product, name: event.target.value })} /></label>
            <label>Category<select value={product.category} onChange={(event) => setProduct({ ...product, category: event.target.value as Product["category"] })}>{["PPE", "Tools", "Supplies"].map((category) => <option key={category}>{category}</option>)}</select></label>
            <label>Icon<input value={product.icon} onChange={(event) => setProduct({ ...product, icon: event.target.value })} /></label>
            <label>Description<input value={product.description} onChange={(event) => setProduct({ ...product, description: event.target.value })} /></label>
            <button type="button" onClick={() => run((current) => { if (productIsNew && current.products.some((item) => item.id === product.id)) throw new Error("Product ID already exists."); return saveProduct(current, product); }, "Product saved.")}>Save product</button>
          </div>
        </>}

        {section === "faults" && <>
          <h3>Fault simulator · {deviceId}</h3>
          <p>Faults are deterministic and apply only to the selected device. One-time faults clear when triggered; persistent faults remain until cleared.</p>
          <div className="admin-controls">
            <label>Fault<select value={faultKind} onChange={(event) => setFaultKind(event.target.value as FaultKind)}>{(Object.keys(faultLabels) as FaultKind[]).map((kind) => <option key={kind} value={kind}>{faultLabels[kind]}</option>)}</select></label>
            <label>Mode<select value={faultMode} onChange={(event) => setFaultMode(event.target.value as "once" | "persistent")}><option value="once">One-time</option><option value="persistent">Persistent</option></select></label>
            <button type="button" onClick={() => run((current) => setFault(current, deviceId, faultKind, faultMode), "Fault activated.")}>Activate fault</button>
            <label>Delay in ms<input type="number" min="0" max="30000" value={delay} onChange={(event) => setDelay(Number(event.target.value))} /></label>
            <button type="button" onClick={() => run((current) => setResponseDelay(current, deviceId, delay), "Delay configured.")}>Save delay</button>
          </div>
          <h4>Active faults</h4>
          {device.faults.length === 0 ? <p>No active faults on this device.</p> : device.faults.map((fault) => <div className="admin-record" key={fault.kind}><span>{faultLabels[fault.kind]} · {fault.mode}</span><button type="button" onClick={() => run((current) => setFault(current, deviceId, fault.kind, "clear"), "Fault cleared.")}>Clear</button></div>)}
        </>}

        {(section === "transactions" || section === "logs") && <>
          <h3>{section === "logs" ? "System logs" : "Transaction history"}</h3>
          <div className="admin-controls"><label>Search<input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Search records" /></label>
            {section === "logs" && <label>Level<select value={logLevel} onChange={(event) => setLogLevel(event.target.value)}>{["ALL", "INFO", "WARNING", "ERROR"].map((level) => <option key={level}>{level}</option>)}</select></label>}
            <button type="button" onClick={() => exportRows(section, section === "logs" ? logs : transactionExport, "csv")}>Export CSV</button>
            <button type="button" onClick={() => exportRows(section, section === "logs" ? logs : transactionExport, "json")}>Export JSON</button>
          </div>
          {section === "logs" ? (logs.length === 0 ? <p>No matching logs.</p> : <div className="table-scroll"><table><thead><tr><th>TIME</th><th>LEVEL</th><th>DEVICE</th><th>CORRELATION</th><th>MESSAGE</th></tr></thead><tbody>{logs.map((item) => <tr key={item.id}><td>{new Date(item.timestamp).toLocaleString()}</td><td>{item.level}</td><td>{item.deviceId ?? "—"}</td><td>{item.correlationId ?? "—"}</td><td>{item.message}</td></tr>)}</tbody></table></div>) : (transactions.length === 0 ? <p>No matching transactions.</p> : <div className="table-scroll"><table><thead><tr><th>ID / CORRELATION</th><th>TIME</th><th>EMPLOYEE</th><th>DEVICE</th><th>PRODUCT / QTY</th><th>STATUS / ERROR</th></tr></thead><tbody>{transactions.map((tx) => <tr key={tx.id}><td>{tx.id} / {tx.correlationId}</td><td>{new Date(tx.timestamp).toLocaleString()}</td><td>{tx.employeeId}</td><td>{tx.deviceId}</td><td>{tx.productId} / {tx.quantity}</td><td>{tx.status} {tx.errorCode ?? ""}</td></tr>)}</tbody></table></div>)}
        </>}
      </div>
    </section>
  );
}
