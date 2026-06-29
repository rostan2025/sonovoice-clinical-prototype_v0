import { CircleHelp, Settings } from "lucide-react";
import { Button } from "./ui";

function StatusPill() {
  return <span className="status-pill">Device connected</span>;
}

export function Header({ onSettings, onHelp }: { onSettings: () => void; onHelp: () => void }) {
  return (
    <header className="app-header">
      <div>
        <div className="brand">SonoVoice</div>
        <div className="subtitle">Laryngeal Function Study</div>
      </div>
      <div className="header-actions">
        <StatusPill />
        <Button className="header-button" onClick={onSettings}>
          <Settings size={16} /> Settings
        </Button>
        <Button className="header-button" onClick={onHelp}>
          <CircleHelp size={16} /> Help
        </Button>
      </div>
    </header>
  );
}
