import { useMemo, useState } from "react";
import { HelpCircle, Settings, Stethoscope } from "lucide-react";
import { Header } from "./components/Header";
import { WorkflowStepper } from "./components/WorkflowStepper";
import { PatientInfoPage } from "./components/PatientInfoPage";
import { TaskPage } from "./components/TaskPage";
import { ReportPage } from "./components/ReportPage";
import { SettingsWindow } from "./components/SettingsWindow";
import { HelpWindow } from "./components/HelpWindow";
import { Toast } from "./components/Toast";
import { Button } from "./components/ui";
import type { PassageName } from "./data/passages";

export type PatientRecord = {
  firstName: string;
  lastName: string;
  dob: string;
  age: string;
  mrn: string;
  visit: string;
  clinician: string;
  sex: string;
  gender: string;
  notes: string;
  mode: "new" | "returning" | "test";
};

export type PlotStats = {
  mean: number;
  sd: number;
  peak: number;
  left: number;
  right: number;
};

export type TaskState = {
  task: PassageName;
  notes: string;
  cursors: [number, number];
  stats: Record<string, PlotStats>;
};

const steps = ["Patient Info", "Acoustic", "Aerodynamic", "Report"] as const;

const testPatient: PatientRecord = {
  firstName: "Test",
  lastName: "Mode",
  dob: "N/A",
  age: "N/A",
  mrn: "N/A",
  visit: "Test Mode",
  clinician: "",
  sex: "Other / Not specified",
  gender: "Prefer not to say",
  notes: "",
  mode: "test"
};

const emptyStats = {
  f0: { mean: 185, sd: 6.4, peak: 204, left: 181, right: 190 },
  loudness: { mean: 72, sd: 2.3, peak: 78, left: 70, right: 74 },
  airflow: { mean: 126, sd: 16, peak: 176, left: 118, right: 139 },
  pressure: { mean: 7.1, sd: 0.8, peak: 8.6, left: 6.4, right: 7.8 }
};

function App() {
  const [step, setStep] = useState(0);
  const [patient, setPatient] = useState<PatientRecord | null>(null);
  const [validationMessage, setValidationMessage] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [acoustic, setAcoustic] = useState<TaskState>({
    task: "Rainbow Passage",
    notes: "",
    cursors: [15, 45],
    stats: emptyStats
  });
  const [aero, setAero] = useState<TaskState>({
    task: "Rainbow Passage",
    notes: "",
    cursors: [15, 45],
    stats: emptyStats
  });

  const acceptedPatient = useMemo(() => patient ?? testPatient, [patient]);
  const pageClass = step === 3 ? "page report-page-wrap" : "page no-scroll-page";

  const goNext = () => {
    if (step === 0) {
      if (!patient) {
        setPatient(testPatient);
        setStep(1);
        return;
      }
      const hasRequired = patient.mode !== "new" || (patient.firstName.trim() && patient.lastName.trim() && patient.dob.match(/^\d{4}-\d{2}-\d{2}$/));
      if (!hasRequired) {
        setValidationMessage("Please complete the required patient information before continuing.");
        return;
      }
    }
    if (step === 3) {
      setStep(0);
      setPatient(null);
      setValidationMessage("");
      return;
    }
    setStep((current) => Math.min(current + 1, steps.length - 1));
  };

  const goBack = () => {
    setValidationMessage("");
    setStep((current) => Math.max(current - 1, 0));
  };

  return (
    <div className="app-shell">
      <Header onSettings={() => setSettingsOpen(true)} onHelp={() => setHelpOpen(true)} />
      <WorkflowStepper steps={steps} active={step} />
      <main className={pageClass}>
        {step === 0 && (
          <PatientInfoPage
            patient={patient}
            validationMessage={validationMessage}
            onClearValidation={() => setValidationMessage("")}
            onPatientChange={setPatient}
          />
        )}
        {step === 1 && <TaskPage kind="acoustic" state={acoustic} onChange={setAcoustic} />}
        {step === 2 && <TaskPage kind="aerodynamic" state={aero} onChange={setAero} />}
        {step === 3 && <ReportPage patient={acceptedPatient} acoustic={acoustic} aero={aero} onMockAction={setToast} />}
      </main>
      <footer className="bottom-nav">
        <Button variant="primary" disabled={step === 0} onClick={goBack}>
          Back
        </Button>
        <Button variant="primary" onClick={goNext}>
          {step === 3 ? "Done" : step === 1 || step === 2 ? "Accept and Next" : "Next"}
        </Button>
      </footer>
      {settingsOpen && <SettingsWindow onClose={() => setSettingsOpen(false)} />}
      {helpOpen && <HelpWindow onClose={() => setHelpOpen(false)} />}
      {toast && <Toast message={`Mock action only: ${toast}`} onDismiss={() => setToast("")} />}
      <div className="sr-only" aria-hidden="true">
        <Stethoscope />
        <Settings />
        <HelpCircle />
      </div>
    </div>
  );
}

export default App;
