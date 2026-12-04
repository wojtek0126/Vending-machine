import { useEffect, useMemo, useRef, useState } from "react";
import { loadDemoState, resetDemoState, saveDemoState } from "../data/storage";
import { beginDispense, finishDispense } from "../api/simulator";
import type { DemoState, Transaction } from "../domain/types";
import QaLab from "./QaLab";
import Administration from "./Administration";

function App() {
  const [state, setState] = useState<DemoState>(() => loadDemoState());
  const stateRef = useRef(state);
  const timerRef = useRef<number | undefined>(undefined);
  const [employeeId, setEmployeeId] = useState(state.employees[0]?.id ?? "");
  const [deviceId, setDeviceId] = useState(state.devices[0]?.id ?? "");
  const [selectedSlotId, setSelectedSlotId] = useState(state.devices[0]?.slots[0]?.id ?? "");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [notice, setNotice] = useState("");
  const [isDispensing, setIsDispensing] = useState(false);

  useEffect(() => {
    saveDemoState(state);
  }, [state]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const apply = (operation: (current: DemoState) => DemoState) => {
    const next = operation(stateRef.current);
    stateRef.current = next;
    setState(next);
  };

  const device = state.devices.find((item) => item.id === deviceId);
  const employee = state.employees.find((item) => item.id === employeeId);
  const selectedSlot = device?.slots.find((item) => item.id === selectedSlotId);
  const selectedProduct = state.products.find((item) => item.id === selectedSlot?.productId);
  const today = new Date().toDateString();
  const completedCount = state.transactions.filter(
    (item) => item.status === "Completed" && new Date(item.timestamp).toDateString() === today,
  ).length;
  const lowStockCount = device?.slots.filter(
    (slot) => slot.quantity <= slot.minimumStock,
  ).length ?? 0;
  const recentTransactions = state.transactions.slice(0, 5);
  const productById = useMemo(
    () => new Map(state.products.map((product) => [product.id, product])),
    [state.products],
  );

  const handleDispense = () => {
    if (!selectedSlot || !employee || isDispensing) return;
    setNotice("");
    const result = beginDispense(stateRef.current, employeeId, deviceId, selectedSlot.id);
    apply(() => result.state);
    if (result.transaction.status !== "Processing") {
      setNotice(`Request ${result.transaction.status.toLowerCase()} · ${result.transaction.errorCode?.replaceAll("_", " ")}`);
      return;
    }

    setIsDispensing(true);
    timerRef.current = window.setTimeout(() => {
      const next = finishDispense(stateRef.current, result.transaction.id);
      apply(() => next);
      setIsDispensing(false);
      const final = next.transactions.find((item) => item.id === result.transaction.id);
      if (final?.status === "Completed") setNotice(`${selectedProduct?.name ?? "Item"} dispensed successfully.`);
      else if (final?.status === "Awaiting reconciliation") setNotice(`Awaiting reconciliation · ${final.errorCode?.replaceAll("_", " ")}`);
      else setNotice(`Request failed · ${final?.errorCode?.replaceAll("_", " ") ?? "UNKNOWN"}`);
    }, result.delayMs);
  };

  const handleReset = () => {
    if (!window.confirm("Reset all demo transactions and inventory to the original seed data?")) {
      return;
    }
    window.clearTimeout(timerRef.current);
    setIsDispensing(false);
    const freshState = resetDemoState();
    apply(() => freshState);
    setEmployeeId(freshState.employees[0]?.id ?? "");
    setDeviceId(freshState.devices[0]?.id ?? "");
    setSelectedSlotId(freshState.devices[0]?.slots[0]?.id ?? "");
    setNotice("Demonstration data reset.");
  };

  const selectedIsAllowed =
    !!employee &&
    !!selectedProduct &&
    employee.active &&
    employee.permittedProductIds.includes(selectedProduct.id);

  return (
    <main className={`app-shell theme-${theme}`}>
      <header className="topbar">
        <a className="brand" href="#machine" aria-label="FieldKit home">
          <span className="brand-mark">F</span>
          <span>FIELDKIT <span className="brand-sub">/ SMART SUPPLY</span></span>
        </a>
        <div className="topbar-actions">
          <a className="qa-link" href="#qa-laboratory">QA LAB</a>
          <span className="environment-tag"><span className="pulse-dot" /> SIMULATION</span>
          <a className="admin-link" href="#administration">ADMIN</a>
          <button className="icon-button" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>
            {theme === "dark" ? "☼" : "☾"}
          </button>
        </div>
      </header>

      <div className="page-wrap">
        <section className="intro-row">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> WORKPLACE SUPPLY SYSTEM</div>
            <h1>Vending <span>machine</span></h1>
            <p className="intro-copy">Select a supply and identify yourself to request a dispense.</p>
          </div>
          <div className="device-online"><span className={`status-dot ${device?.connectivity !== "Online" ? "status-offline" : ""}`} /> DEVICE {device?.connectivity.toUpperCase()} <span className="device-id">{device?.id}</span></div>
        </section>

        <section className="metrics" aria-label="Machine summary">
          <article className="metric-card"><span className="metric-label">AVAILABLE ITEMS</span><strong>{device?.slots.reduce((total, slot) => total + slot.quantity, 0) ?? 0}<small> units</small></strong><span className="metric-foot">Across 9 active slots</span></article>
          <article className="metric-card"><span className="metric-label">COMPLETED TODAY</span><strong>{completedCount.toString().padStart(2, "0")}</strong><span className="metric-foot">Successful dispenses</span></article>
          <article className={`metric-card ${lowStockCount ? "metric-warning" : ""}`}><span className="metric-label">STOCK ALERTS</span><strong>{lowStockCount.toString().padStart(2, "0")}</strong><span className="metric-foot">{lowStockCount ? "At or below minimum stock" : "All slots above minimum"}</span></article>
        </section>

        <div className="content-grid" id="machine">
          <section className="machine-panel panel">
            <div className="panel-heading">
              <div><div className="eyebrow">{device?.id}</div><h2>Machine inventory</h2></div>
              <span className="slot-count">9 SLOTS</span>
            </div>
            <div className="machine-body">
              <div className="machine-brand"><span className="mini-brand">F</span><span>FIELDKIT <small>INDUSTRIAL SUPPLY</small></span><i className="machine-led" /></div>
              <div className="slot-grid" aria-label="Product slots">
                {device?.slots.map((slot) => {
                  const product = productById.get(slot.productId);
                  const isSelected = selectedSlotId === slot.id;
                  const stockStatus = slot.quantity === 0 ? "empty" : slot.quantity <= slot.minimumStock ? "low" : "available";
                  return (
                    <button
                      type="button"
                      key={slot.id}
                      className={`product-slot ${isSelected ? "selected" : ""} ${stockStatus}`}
                      onClick={() => setSelectedSlotId(slot.id)}
                      aria-pressed={isSelected}
                      data-testid={`slot-${slot.id}`}
                      aria-label={`${product?.name}, slot ${slot.id}, ${slot.quantity} available`}
                    >
                      <span className="slot-number">{slot.id}</span>
                      <span className="product-icon" aria-hidden="true">{product?.icon}</span>
                      <span className="product-name">{product?.name}</span>
                      <span className="product-category">{product?.category}</span>
                      <span className="stock-row"><i className="stock-dot" />{slot.quantity} IN STOCK</span>
                      {isSelected && <span className="selected-marker">SELECTED</span>}
                    </button>
                  );
                })}
              </div>
              <div className="machine-footer"><span>SECURE DISPENSE SYSTEM</span><span>● ● ●</span></div>
            </div>
            <div className="machine-caption"><span><i className="legend-dot green" /> Available</span><span><i className="legend-dot amber" /> Low stock</span><span><i className="legend-dot red" /> Out of stock</span></div>
          </section>

          <aside className="request-column">
            <section className="request-panel panel">
              <div className="panel-heading compact-heading"><div><div className="eyebrow">NEW REQUEST</div><h2>Dispense item</h2></div><span className="step-badge">01</span></div>
              <label className="field-label" htmlFor="device-select">VENDING DEVICE</label>
              <select id="device-select" value={deviceId} onChange={(event) => setDeviceId(event.target.value)} data-testid="device-select">
                {state.devices.map((item) => <option key={item.id} value={item.id}>{item.id} · {item.location}</option>)}
              </select>
              {state.devices.some((item) => item.faults.length > 0) && <p className="fault-indicator" role="status">⚠ FAULT SIMULATION ACTIVE{device?.faults.length ? ` · ${device.faults.length} on selected device` : " · another device"}</p>}
              <label className="field-label" htmlFor="employee">EMPLOYEE IDENTITY</label>
              <select id="employee" value={employeeId} onChange={(event) => setEmployeeId(event.target.value)} data-testid="employee-select">
                {state.employees.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.department}</option>)}
              </select>
              {employee && <div className="employee-summary"><span className="avatar">{employee.name.split(" ").map((part) => part[0]).join("")}</span><span><strong>{employee.name}</strong><small>{employee.role} · {employee.id}</small></span><span className="access-chip">{employee.active ? "ACTIVE" : "INACTIVE"}</span></div>}

              <div className="selection-card">
                <span className="field-label">SELECTED ITEM</span>
                <div className="selected-product">
                  <span className="selected-product-icon">{selectedProduct?.icon}</span>
                  <span><strong>{selectedProduct?.name ?? "No product selected"}</strong><small>{selectedProduct?.description}</small></span>
                </div>
                <div className="selection-meta"><span>SLOT <b>{selectedSlot?.id}</b></span><span>AVAILABLE <b>{selectedSlot?.quantity ?? 0} UNITS</b></span></div>
              </div>

              {notice && <div className={`notice ${notice.includes("rejected") || notice.includes("failed") || notice.includes("Awaiting") ? "notice-error" : "notice-success"}`} role="status" data-testid="dispense-result">{notice}</div>}
              <button
                type="button"
                className="dispense-button"
                disabled={!selectedSlot || selectedSlot.quantity < 1 || isDispensing}
                onClick={handleDispense}
                data-testid="dispense-button"
              >
                {isDispensing ? <><span className="spinner" /> DISPENSING ITEM…</> : <>DISPENSE ITEM <span>→</span></>}
              </button>
              {!selectedIsAllowed && employee && selectedProduct && <p className="access-warning" role="alert">This employee is not authorized to request this product.</p>}
              {selectedSlot?.quantity === 0 && <p className="access-warning" role="alert">This slot is out of stock.</p>}
              <p className="request-footnote"><span>✓</span> Request will be recorded in the transaction history.</p>
            </section>

            <section className="help-card">
              <span className="help-icon">i</span><div><strong>QA demonstration environment</strong><p>Seeded demo identities only. No real employee data or hardware is connected.</p></div>
            </section>
          </aside>
        </div>

        <section className="history-panel panel">
          <div className="panel-heading history-heading"><div><div className="eyebrow">AUDIT TRAIL</div><h2>Recent transactions</h2></div><span className="transaction-count">{state.transactions.length} TOTAL</span></div>
          {recentTransactions.length === 0 ? (
            <div className="empty-state"><span className="empty-icon">↗</span><strong>No transactions yet</strong><p>Completed and rejected dispense requests will appear here.</p></div>
          ) : (
            <div className="table-scroll">
              <table>
                <thead><tr><th>TRANSACTION</th><th>EMPLOYEE</th><th>ITEM</th><th>TIME</th><th>STATUS</th></tr></thead>
                <tbody>
                  {recentTransactions.map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} state={state} />)}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <Administration state={state} deviceId={deviceId} selectDevice={setDeviceId} apply={apply} />
        <QaLab />
        <footer className="page-footer"><span>FIELDKIT SMART SUPPLY <b>·</b> QA PORTFOLIO SIMULATION</span><button type="button" className="reset-button" onClick={handleReset} data-testid="reset-demo">RESET DEMO DATA</button></footer>
      </div>
    </main>
  );
}

function TransactionRow({ transaction, state }: { transaction: Transaction; state: DemoState }) {
  const employee = state.employees.find((item) => item.id === transaction.employeeId);
  const product = state.products.find((item) => item.id === transaction.productId);
  return (
    <tr data-testid={`transaction-${transaction.id}`}>
      <td className="transaction-id">{transaction.id}</td>
      <td>{employee?.name ?? transaction.employeeId}</td>
      <td>{product?.name ?? transaction.productId}</td>
      <td>{new Date(transaction.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</td>
      <td><span className={`transaction-status status-${transaction.status.toLowerCase().replaceAll(" ", "-")}`}><i />{transaction.status}</span>{transaction.errorCode && <small className="error-code">{transaction.errorCode}</small>}</td>
    </tr>
  );
}

export default App;
