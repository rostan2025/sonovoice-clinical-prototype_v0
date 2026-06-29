import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { PatientRecord } from "../App";
import { fakePatients, type FakePatient } from "../data/fakePatients";
import { Button, Card, DataTable } from "./ui";

const clinicians = ["Enter new name...", "Dr. Lee", "Dr. Shah", "Dr. Nguyen", "Dr. Garcia", "Alex Morgan, CCC-SLP", "Priya Patel, CCC-SLP"];
const sexOptions = ["Female", "Male", "Intersex", "Other / Not specified"];
const genderOptions = ["Woman", "Man", "Non-binary", "Other", "Prefer not to say"];

type Mode = "landing" | "new" | "returning" | "form";

const calculateAge = (dob: string) => {
  if (!dob.match(/^\d{4}-\d{2}-\d{2}$/)) return "";
  const birth = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return "";
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDelta = today.getMonth() - birth.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && today.getDate() < birth.getDate())) age -= 1;
  return age >= 0 ? String(age) : "";
};

const blankPatient = (): PatientRecord => ({
  firstName: "",
  lastName: "",
  dob: "",
  age: "",
  mrn: "",
  visit: "First Visit",
  clinician: "Dr. Lee",
  sex: "Other / Not specified",
  gender: "Prefer not to say",
  notes: "",
  mode: "new"
});

const patientFromFake = (patient: FakePatient): PatientRecord => ({
  firstName: patient.firstName,
  lastName: patient.lastName,
  dob: patient.dob,
  age: calculateAge(patient.dob),
  mrn: patient.mrn,
  visit: String(patient.visitNumber),
  clinician: "Dr. Lee",
  sex: patient.sex,
  gender: patient.gender,
  notes: "",
  mode: "returning"
});

export function PatientInfoPage({
  patient,
  validationMessage,
  onClearValidation,
  onPatientChange
}: {
  patient: PatientRecord | null;
  validationMessage: string;
  onClearValidation: () => void;
  onPatientChange: (patient: PatientRecord) => void;
}) {
  const [mode, setMode] = useState<Mode>(patient ? "form" : "landing");

  const startNew = () => {
    onClearValidation();
    onPatientChange(blankPatient());
    setMode("form");
  };

  const showReturning = () => {
    onClearValidation();
    setMode("returning");
  };

  if (mode === "landing") return <PatientLanding onNew={startNew} onReturning={showReturning} />;
  if (mode === "returning") {
    return (
      <ReturningPatientSearch
        onAddExam={(selected) => {
          onPatientChange(patientFromFake(selected));
          setMode("form");
        }}
      />
    );
  }
  return (
    <PatientForm
      patient={patient ?? blankPatient()}
      validationMessage={validationMessage}
      onChange={(next) => {
        onClearValidation();
        onPatientChange(next);
      }}
    />
  );
}

function PatientLanding({ onNew, onReturning }: { onNew: () => void; onReturning: () => void }) {
  return (
    <div className="patient-landing">
      <Button className="landing-choice" onClick={onNew}>
        New Patient
      </Button>
      <Button className="landing-choice" onClick={onReturning}>
        Returning Patient
      </Button>
    </div>
  );
}

function Field({
  label,
  children,
  wide = false
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`field ${wide ? "wide" : ""}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function PatientForm({
  patient,
  validationMessage,
  onChange
}: {
  patient: PatientRecord;
  validationMessage: string;
  onChange: (patient: PatientRecord) => void;
}) {
  const [additionalDemographic, setAdditionalDemographic] = useState(patient.mode === "returning");
  const [customClinician, setCustomClinician] = useState("");
  const returning = patient.mode === "returning";
  const clinicianValue = clinicians.includes(patient.clinician) ? patient.clinician : "Enter new name...";

  const update = (patch: Partial<PatientRecord>) => onChange({ ...patient, ...patch });
  const clinicianChanged = (value: string) => update({ clinician: value === "Enter new name..." ? customClinician : value });

  return (
    <Card className="patient-form-card">
      {validationMessage && <div className="validation-box">{validationMessage}</div>}
      <div className="form-grid patient-form-grid">
        <Field label="First name">
          <input value={patient.firstName} disabled={returning} onChange={(event) => update({ firstName: event.target.value })} />
        </Field>
        <Field label="Last name">
          <input value={patient.lastName} disabled={returning} onChange={(event) => update({ lastName: event.target.value })} />
        </Field>
        <Field label="Date of birth">
          <input
            type="date"
            value={patient.dob.match(/^\d{4}-\d{2}-\d{2}$/) ? patient.dob : ""}
            disabled={returning}
            onChange={(event) => update({ dob: event.target.value, age: calculateAge(event.target.value) })}
          />
        </Field>
        <Field label="Age">
          <input value={patient.age} readOnly />
        </Field>
        <Field label="MRN">
          <input value={patient.mrn} disabled={returning} onChange={(event) => update({ mrn: event.target.value })} />
        </Field>
        <Field label="Visit #">
          <input value={patient.visit} readOnly />
        </Field>
        <label className="check-row wide">
          <input
            type="checkbox"
            checked={additionalDemographic}
            onChange={(event) => setAdditionalDemographic(event.target.checked)}
          />
          <span>Additional demographic</span>
        </label>
        {additionalDemographic && (
          <>
            <Field label="Sex">
              <select value={patient.sex} disabled={returning} onChange={(event) => update({ sex: event.target.value })}>
                {sexOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </Field>
            <Field label="Gender">
              <select value={patient.gender} disabled={returning} onChange={(event) => update({ gender: event.target.value })}>
                {genderOptions.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </select>
            </Field>
          </>
        )}
        <Field label="Clinician">
          <select value={clinicianValue} onChange={(event) => clinicianChanged(event.target.value)}>
            {clinicians.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </Field>
        {clinicianValue === "Enter new name..." && (
          <Field label="Clinician name">
            <input
              value={customClinician}
              onChange={(event) => {
                setCustomClinician(event.target.value);
                update({ clinician: event.target.value });
              }}
            />
          </Field>
        )}
        <Field label="Session Notes" wide>
          <textarea value={patient.notes} onChange={(event) => update({ notes: event.target.value })} />
        </Field>
      </div>
    </Card>
  );
}

function ReturningPatientSearch({ onAddExam }: { onAddExam: (patient: FakePatient) => void }) {
  const [query, setQuery] = useState("");
  const [selectedMrn, setSelectedMrn] = useState("");
  const selected = fakePatients.find((patient) => patient.mrn === selectedMrn);
  const rows = useMemo(() => {
    const normalized = query.toLowerCase();
    return fakePatients.filter((patient) =>
      `${patient.firstName} ${patient.lastName} ${patient.mrn} ${patient.dob} ${patient.lastVisitDate}`.toLowerCase().includes(normalized)
    );
  }, [query]);

  return (
    <Card title="Returning Patient" className="returning-card">
      <label className="search-box">
        <Search size={18} />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" />
      </label>
      <div className="table-scroll">
        <DataTable>
          <thead>
            <tr>
              <th>Patient Full Name</th>
              <th>MRN</th>
              <th>DOB</th>
              <th>Last Visit Date</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((patient) => (
              <tr
                className={patient.mrn === selectedMrn ? "selected" : ""}
                key={patient.mrn}
                onClick={() => setSelectedMrn(patient.mrn)}
              >
                <td>{patient.firstName} {patient.lastName}</td>
                <td>{patient.mrn}</td>
                <td>{patient.dob}</td>
                <td>{patient.lastVisitDate}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      </div>
      <div className="align-end">
        <Button variant="primary" disabled={!selected} onClick={() => selected && onAddExam(selected)}>
          Add New Exam
        </Button>
      </div>
    </Card>
  );
}
