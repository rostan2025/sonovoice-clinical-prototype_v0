import { useEffect, useRef, useState } from "react";
import { ChevronDown, Download, FileText } from "lucide-react";
import type { PatientRecord, TaskState } from "../App";
import { getNormativeProfile } from "../data/normativeProfiles";
import { Button, Card, DataTable } from "./ui";
import { MockPlot, acousticPlots, aeroPlots, computeStats } from "./TaskPage";

const today = new Intl.DateTimeFormat("en-US").format(new Date());

export function ReportPage({
  patient,
  acoustic,
  aero,
  onMockAction
}: {
  patient: PatientRecord;
  acoustic: TaskState;
  aero: TaskState;
  onMockAction: (name: string) => void;
}) {
  const norm = getNormativeProfile(patient.sex);
  const [showAcoustic, setShowAcoustic] = useState(true);
  const [showAero, setShowAero] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fullName = `${patient.firstName} ${patient.lastName}`.trim();
  const f0A = acoustic.stats.f0;
  const loudA = acoustic.stats.loudness;
  const f0B = aero.stats.f0;
  const loudB = aero.stats.loudness;
  const airflow = aero.stats.airflow;
  const pressure = aero.stats.pressure;

  useEffect(() => {
    const area = scrollRef.current;
    if (!area) return;
    const onScroll = () => setScrolled(area.scrollTop > 20 || area.scrollTop + area.clientHeight >= area.scrollHeight - 12);
    area.addEventListener("scroll", onScroll);
    onScroll();
    return () => area.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="report-scroll" ref={scrollRef}>
      <Card title="Patient Information">
        <DataTable className="info-table">
          <tbody>
            <tr><th>Patient Name</th><td>{fullName}</td><th>MRN</th><td>{patient.mrn}</td><th>Sex</th><td>{patient.sex}</td></tr>
            <tr><th>DOB</th><td>{patient.dob}</td><th>Age</th><td>{patient.age}</td><th>Gender</th><td>{patient.gender}</td></tr>
            <tr><th>Visit #</th><td>{patient.visit}</td><th>Clinician</th><td>{patient.clinician}</td><th>Eval Date</th><td>{today}</td></tr>
          </tbody>
        </DataTable>
      </Card>
      <Card title="Metrics for Billing">
        <DataTable>
          <thead><tr><th>Eval Type</th><th>Measure</th><th>Mean (Norm Mean)</th><th>SD</th><th>Peak</th><th>Task performed</th></tr></thead>
          <tbody>
            <MetricRow type="Acoustic" measure="F0" stat={f0A} norm={`${norm.f0} Hz`} unit="Hz" task={acoustic.task} />
            <MetricRow type="Acoustic" measure="Loudness" stat={loudA} norm={`${norm.loudness} dB SPL`} unit="dB SPL" task={acoustic.task} />
            <tr><td>Acoustic</td><td>CPP</td><td>12.8 dB ({norm.cpp.toFixed(1)} dB)</td><td></td><td></td><td>{acoustic.task}</td></tr>
            <MetricRow type="Aerodynamic" measure="F0" stat={f0B} norm={`${norm.f0} Hz`} unit="Hz" task={aero.task} />
            <MetricRow type="Aerodynamic" measure="Loudness" stat={loudB} norm={`${norm.loudness} dB SPL`} unit="dB SPL" task={aero.task} />
            <MetricRow type="Aerodynamic" measure="Airflow" stat={airflow} norm={`${norm.airflow} mL/s`} unit="mL/s" task={aero.task} />
            <MetricRow type="Aerodynamic" measure="Intraoral Pressure" stat={pressure} norm={`${norm.pressure.toFixed(1)} cmH2O`} unit="cmH2O" task={aero.task} />
          </tbody>
        </DataTable>
      </Card>
      <Card title="Test Conditions">
        <DataTable>
          <thead><tr><th>Condition</th><th>Value</th><th>Status / Note</th></tr></thead>
          <tbody>
            <tr><td>Device connection</td><td>Connected</td><td>Ready</td></tr>
            <tr><td>Acoustic task</td><td>{acoustic.task}</td><td>Accepted</td></tr>
            <tr><td>Aerodynamic task</td><td>{aero.task}</td><td>Accepted</td></tr>
            <tr><td>Normative reference</td><td>{patient.sex}</td><td>Mean shown in parentheses</td></tr>
            <tr><td>Software/device values</td><td>Mock placeholders</td><td>For workflow review only</td></tr>
          </tbody>
        </DataTable>
      </Card>
      <Card title="Report Comments">
        <textarea className="report-comments" placeholder="Final clinician comments for report" />
      </Card>
      <Card>
        <label className="check-row"><input type="checkbox" checked={showAcoustic} onChange={(event) => setShowAcoustic(event.target.checked)} /> <span>Attach acoustic plot selection</span></label>
        {showAcoustic && <MiniPlots plots={acousticPlots.filter((plot) => ["f0", "loudness"].includes(plot.key))} cursors={acoustic.cursors} />}
      </Card>
      <Card>
        <label className="check-row"><input type="checkbox" checked={showAero} onChange={(event) => setShowAero(event.target.checked)} /> <span>Attach aerodynamic plot selection</span></label>
        {showAero && <MiniPlots plots={aeroPlots.filter((plot) => plot.measurement)} cursors={aero.cursors} />}
      </Card>
      <div className="export-row">
        {["Download General Report", "Download Billing Report", "Export CSV", "Export WAV"].map((label) => (
          <Button key={label} variant="primary" onClick={() => onMockAction(label)}>
            {label.includes("Download") ? <Download size={16} /> : <FileText size={16} />} {label}
          </Button>
        ))}
      </div>
      <div className={`scroll-cue ${scrolled ? "faded" : ""}`}><ChevronDown size={22} /></div>
    </div>
  );
}

function MetricRow({ type, measure, stat, norm, unit, task }: { type: string; measure: string; stat?: { mean: number; sd: number; peak: number }; norm: string; unit: string; task: string }) {
  return (
    <tr>
      <td>{type}</td>
      <td>{measure}</td>
      <td>{stat?.mean.toFixed(1)} {unit} ({norm})</td>
      <td>{stat?.sd.toFixed(1)}</td>
      <td>{stat?.peak.toFixed(1)} {unit}</td>
      <td>{task}</td>
    </tr>
  );
}

function MiniPlots({ plots, cursors }: { plots: Array<{ key: string; title: string; unit: string; base: number; amplitude: number; min: number; max: number; zone?: [number, number]; measurement?: boolean }>; cursors: [number, number] }) {
  return (
    <div className="mini-grid">
      {plots.map((plot) => (
        <MockPlot
          key={plot.key}
          config={plot}
          seed={0.8}
          tick={0}
          running={false}
          bio={false}
          cursors={cursors}
          view={[0, 60]}
          stats={computeStats(plot, 0.8, cursors)}
          playhead={null}
          onCursorChange={() => undefined}
          mini
        />
      ))}
    </div>
  );
}
