import { FloatingWindow, WindowFooter } from "./FloatingWindow";

export function SettingsWindow({ onClose }: { onClose: () => void }) {
  return (
    <FloatingWindow title="Settings" onClose={onClose} footer={<WindowFooter onClose={onClose} />}>
      <div className="settings-sections">
        <section>
          <h3>Exam Defaults</h3>
          <label className="field"><span>Default exam type</span><select><option>Acoustic + Aerodynamic</option><option>Acoustic only</option><option>Aerodynamic only</option></select></label>
          <label className="field"><span>Default task/prompt</span><select><option>Rainbow Passage</option><option>Sustained /a/</option><option>Counting 1 to 10</option><option>Other 1</option><option>Other 2</option></select></label>
          <label className="field"><span>Default clinician</span><select><option>Clinician Name</option><option>Dr. Lee</option><option>Dr. Shah</option><option>Dr. Nguyen</option><option>Dr. Garcia</option><option>Alex Morgan, CCC-SLP</option><option>Priya Patel, CCC-SLP</option></select></label>
        </section>
        <section>
          <h3>Report Preferences</h3>
          <label className="field"><span>Include graphs in report</span><select><option>Yes</option><option>No</option></select></label>
          <label className="field"><span>Include clinician notes</span><select><option>Yes</option><option>No</option></select></label>
          <label className="field"><span>Report format</span><select><option>PDF</option><option>Text</option><option>CSV</option></select></label>
        </section>
        <section>
          <h3>Display Preferences</h3>
          <div className="unit-grid"><span>Frequency</span><b>Hz</b><span>Loudness</span><b>dB SPL</b><span>Airflow</span><b>mL/sec</b><span>Pressure</span><b>cmH2O</b></div>
          <label className="field"><span>Show normative compare</span><select><option>On</option><option>Off</option></select></label>
          <label className="field"><span>Show prior visit compare</span><select><option>On</option><option>Off</option></select></label>
        </section>
      </div>
    </FloatingWindow>
  );
}
