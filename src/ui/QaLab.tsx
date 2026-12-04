const repo = "https://github.com/wojtek0126/Vending-machine";

export default function QaLab() {
  return (
    <section className="qa-lab panel" id="qa-laboratory" aria-labelledby="qa-lab-heading">
      <div className="panel-heading">
        <div><div className="eyebrow">QUALITY ENGINEERING</div><h2 id="qa-lab-heading">QA Laboratory</h2></div>
        <span className="transaction-count">EVIDENCE LABELS</span>
      </div>
      <div className="qa-lab-content">
        <p>This static view does not run tests or import live CI results. Review the linked evidence for a specific commit and run.</p>
        <ul>
          <li><strong>Test execution:</strong> <span>Not yet executed in this view.</span> <a href={`${repo}/actions`}>GitHub Actions runs and artifacts</a></li>
          <li><strong>Risk register:</strong> <span>Manually reviewed code inspection; reproduction pending.</span> <a href={`${repo}/blob/main/docs/qa/RISK_REGISTER.md`}>Risk register</a></li>
          <li><strong>Requirements coverage:</strong> <span>Not yet executed in this view.</span> <a href={`${repo}/blob/main/docs/qa/REQUIREMENTS_TRACEABILITY.md`}>Traceability</a></li>
          <li><strong>Known issues:</strong> <span>Manually reviewed code inspection; reproduction pending.</span> <a href={`${repo}/blob/main/docs/qa/KNOWN_ISSUES.md`}>Known issues</a></li>
          <li><strong>Fleet release status:</strong> <span>Not yet implemented or executed.</span></li>
          <li><strong>Fault injection:</strong> <span>Simulated demonstration; execution results are not imported here.</span> <a href="#administration">Open simulator</a></li>
          <li><strong>AI QA findings:</strong> <span>Not yet executed; human review required.</span></li>
          <li><strong>Test reports and video:</strong> <span>Not yet executed in this view.</span> <a href={`${repo}/actions`}>Find evidence in a completed run</a></li>
        </ul>
      </div>
    </section>
  );
}
