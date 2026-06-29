export function WorkflowStepper({ steps, active }: { steps: readonly string[]; active: number }) {
  return (
    <nav className="workflow-stepper" aria-label="Workflow">
      {steps.map((label, index) => (
        <div className={`step-item ${index === active ? "active" : ""}`} key={label}>
          <span className="step-number">{index + 1}</span>
          <span>{label}</span>
        </div>
      ))}
    </nav>
  );
}
