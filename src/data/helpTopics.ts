export type HelpTopic = {
  group: string;
  title: string;
  bullets: string[];
};

export const helpTopics: HelpTopic[] = [
  {
    group: "Exam Workflow",
    title: "Select or create patient",
    bullets: [
      "Start with New Patient or Returning Patient.",
      "Confirm patient details before continuing.",
      "Returning patient records can be selected from the clinic database."
    ]
  },
  {
    group: "Exam Workflow",
    title: "Enter visit/session notes",
    bullets: [
      "Add relevant visit notes before testing.",
      "Notes can be included in the final report.",
      "Avoid entering unnecessary information in this prototype."
    ]
  },
  {
    group: "Exam Workflow",
    title: "Complete acoustic measures",
    bullets: [
      "Select the speech task.",
      "Start or resume the measurement view.",
      "Use the cursor range to select the analysis segment."
    ]
  },
  {
    group: "Exam Workflow",
    title: "Review acoustic analysis",
    bullets: ["Review F0 and loudness trends.", "Confirm the selected cursor range.", "Accept the acoustic task to continue."]
  },
  {
    group: "Exam Workflow",
    title: "Complete aerodynamic measures",
    bullets: [
      "Select the speech task.",
      "Record airflow and intraoral pressure measures.",
      "Use the same cursor range across synchronized plots."
    ]
  },
  {
    group: "Exam Workflow",
    title: "Review aerodynamic analysis",
    bullets: ["Review airflow and pressure traces.", "Confirm the selected segment.", "Accept the aerodynamic task to continue."]
  },
  {
    group: "Exam Workflow",
    title: "Generate summary report",
    bullets: [
      "Review patient information, metrics, and test conditions.",
      "Add report comments if needed.",
      "Export buttons are mock actions in this prototype."
    ]
  },
  {
    group: "Hardware Setup",
    title: "Device Assembly",
    bullets: [
      "Confirm device components are assembled before use.",
      "Check tubing, mask, sensors, and cable connections.",
      "Replace disposable parts according to clinic procedure."
    ]
  },
  {
    group: "Hardware Setup",
    title: "Device Connection",
    bullets: [
      "Confirm the device connection indicator is active.",
      "Check cable seating and USB connection.",
      "Restart the device connection if needed."
    ]
  },
  {
    group: "Hardware Setup",
    title: "Device Cleaning",
    bullets: [
      "Follow clinic cleaning protocol.",
      "Clean reusable exterior surfaces after use.",
      "Replace disposable components between patients."
    ]
  },
  {
    group: "Need Assistance?",
    title: "Support contact",
    bullets: ["SonoVoice Support", "support@sonovoice.example", "1-800-SONO-VOICE"]
  },
  {
    group: "Need Assistance?",
    title: "Troubleshooting guide",
    bullets: [
      "Confirm the device is connected.",
      "Confirm the browser window is active.",
      "Refresh the prototype if the interface becomes unresponsive.",
      "Contact support if the issue continues."
    ]
  }
];
