import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import type { PlotStats, TaskState } from "../App";
import { passageNames, passages } from "../data/passages";
import type { PassageName } from "../data/passages";
import { Button, Card } from "./ui";

type PlotConfig = {
  key: string;
  title: string;
  unit: string;
  base: number;
  amplitude: number;
  min: number;
  max: number;
  zone?: [number, number];
  measurement?: boolean;
};

const acousticPlots: PlotConfig[] = [
  { key: "audio", title: "Audio Signal", unit: "", base: 0, amplitude: 1, min: -1.2, max: 1.2 },
  { key: "f0", title: "Pitch / F0 (Hz)", unit: "Hz", base: 185, amplitude: 18, min: 120, max: 240, zone: [170, 210], measurement: true },
  { key: "loudness", title: "Loudness (dB SPL)", unit: "dB SPL", base: 72, amplitude: 8, min: 55, max: 90, zone: [68, 78], measurement: true }
];

const aeroPlots: PlotConfig[] = [
  ...acousticPlots,
  { key: "airflow", title: "Airflow (mL/s)", unit: "mL/s", base: 125, amplitude: 45, min: 40, max: 220, zone: [100, 180], measurement: true },
  { key: "pressure", title: "Intraoral Pressure (cmH2O)", unit: "cmH2O", base: 7, amplitude: 2, min: 2, max: 12, zone: [5, 9], measurement: true }
];

const generateValue = (config: PlotConfig, time: number, seed: number) => {
  if (config.key === "audio") {
    return Math.sin(time * 3.8 + seed) * 0.7 + Math.sin(time * 12.5) * 0.22 + Math.sin(time * 21.1) * 0.08;
  }
  if (config.key === "airflow") {
    return config.base + Math.max(0, Math.sin(time * 0.85 + seed)) * 45 + Math.sin(time * 2.3) * 10;
  }
  return config.base + Math.sin(time * 0.52 + seed) * config.amplitude * 0.55 + Math.sin(time * 1.7) * config.amplitude * 0.22;
};

const computeStats = (config: PlotConfig, seed: number, cursors: [number, number]): PlotStats => {
  const points = Array.from({ length: 80 }, (_, index) => {
    const t = cursors[0] + ((cursors[1] - cursors[0]) * index) / 79;
    return generateValue(config, t, seed);
  });
  const mean = points.reduce((sum, value) => sum + value, 0) / points.length;
  const variance = points.reduce((sum, value) => sum + (value - mean) ** 2, 0) / points.length;
  return {
    mean,
    sd: Math.sqrt(variance),
    peak: Math.max(...points),
    left: generateValue(config, cursors[0], seed),
    right: generateValue(config, cursors[1], seed)
  };
};

export function TaskPage({
  kind,
  state,
  onChange
}: {
  kind: "acoustic" | "aerodynamic";
  state: TaskState;
  onChange: (state: TaskState) => void;
}) {
  const [running, setRunning] = useState(true);
  const [tick, setTick] = useState(0);
  const [bio, setBio] = useState(true);
  const [zoomed, setZoomed] = useState(false);
  const [playhead, setPlayhead] = useState<number | null>(null);
  const plots = kind === "acoustic" ? acousticPlots : aeroPlots;
  const seed = kind === "acoustic" ? 0.8 : 1.7;
  const view: [number, number] = zoomed ? [Math.max(0, state.cursors[0] - 5), Math.min(60, state.cursors[1] + 5)] : [0, 60];

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setTick((value) => (value + 0.32) % 60), 120);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement).tagName;
      if (event.code === "Space" && !["INPUT", "TEXTAREA", "SELECT"].includes(tag)) {
        event.preventDefault();
        setRunning((value) => !value);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (playhead === null) return;
    const timer = window.setInterval(() => {
      setPlayhead((value) => {
        if (value === null) return null;
        const next = value + 0.7;
        return next > state.cursors[1] ? null : next;
      });
    }, 80);
    return () => window.clearInterval(timer);
  }, [playhead, state.cursors]);

  const setTask = (task: PassageName) => onChange({ ...state, task });
  const setCursors = (cursors: [number, number]) => {
    const stats = Object.fromEntries(plots.filter((plot) => plot.measurement).map((plot) => [plot.key, computeStats(plot, seed, cursors)]));
    onChange({ ...state, cursors, stats: { ...state.stats, ...stats } });
  };

  const clearPlot = () => {
    setTick(0);
    setPlayhead(null);
    setCursors([15, 45]);
  };

  return (
    <div className={`task-layout ${kind === "aerodynamic" ? "aero" : ""}`}>
      <Card title={kind === "acoustic" ? "Acoustic Task" : "Aerodynamic Task"} className="task-card">
        <label className="field">
          <span>Prompt / passage</span>
          <select value={state.task} onChange={(event) => setTask(event.target.value as PassageName)}>
            {passageNames.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div className="passage-box">{passages[state.task]}</div>
        <label className="field">
          <span>Notes</span>
          <textarea placeholder="Notes" value={state.notes} onChange={(event) => onChange({ ...state, notes: event.target.value })} />
        </label>
        <div className="control-grid">
          <label className="check-row">
            <input type="checkbox" checked={bio} onChange={(event) => setBio(event.target.checked)} />
            <span>Enable bio-feedback</span>
          </label>
          <Button onClick={() => setRunning((value) => !value)}>{running ? <Pause size={16} /> : <Play size={16} />} {running ? "Pause" : "Resume"}</Button>
          <Button onClick={clearPlot}><RotateCcw size={16} /> Clear plot</Button>
          <Button onClick={() => setZoomed(true)}><ZoomIn size={16} /> Zoom-in</Button>
          <Button onClick={() => setZoomed(false)}><ZoomOut size={16} /> Zoom-out</Button>
        </div>
      </Card>
      <div className="plot-stack">
        {plots.map((plot) => (
          <MockPlot
            key={plot.key}
            config={plot}
            seed={seed}
            tick={tick}
            running={running}
            bio={bio}
            cursors={state.cursors}
            view={view}
            stats={state.stats[plot.key] ?? computeStats(plot, seed, state.cursors)}
            playhead={plot.key === "audio" ? playhead : null}
            onPlay={() => setPlayhead(state.cursors[0])}
            onCursorChange={setCursors}
          />
        ))}
      </div>
    </div>
  );
}

export function MockPlot({
  config,
  seed,
  tick,
  running,
  bio,
  cursors,
  view,
  stats,
  playhead,
  onPlay,
  onCursorChange,
  mini = false
}: {
  config: PlotConfig;
  seed: number;
  tick: number;
  running: boolean;
  bio: boolean;
  cursors: [number, number];
  view: [number, number];
  stats: PlotStats;
  playhead: number | null;
  onPlay?: () => void;
  onCursorChange: (cursors: [number, number]) => void;
  mini?: boolean;
}) {
  const width = 760;
  const height = mini ? 108 : 132;
  const leftPad = 44;
  const rightPad = 16;
  const topPad = 18;
  const bottomPad = 24;
  const plotWidth = width - leftPad - rightPad;
  const plotHeight = height - topPad - bottomPad;
  const timeToX = (time: number) => leftPad + ((time - view[0]) / (view[1] - view[0])) * plotWidth;
  const valueToY = (value: number) => topPad + (1 - (value - config.min) / (config.max - config.min)) * plotHeight;
  const points = useMemo(() => {
    return Array.from({ length: 160 }, (_, index) => {
      const time = view[0] + ((view[1] - view[0]) * index) / 159;
      const value = generateValue(config, time + tick * 0.08, seed);
      return `${timeToX(time).toFixed(1)},${valueToY(value).toFixed(1)}`;
    }).join(" ");
  }, [config, seed, tick, view]);
  const zoneY1 = config.zone ? valueToY(config.zone[1]) : 0;
  const zoneY2 = config.zone ? valueToY(config.zone[0]) : 0;

  const updateNearestCursor = (clientX: number, rect: DOMRect) => {
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left - leftPad) / plotWidth));
    const time = view[0] + ratio * (view[1] - view[0]);
    const nearest = Math.abs(time - cursors[0]) < Math.abs(time - cursors[1]) ? 0 : 1;
    const next: [number, number] = nearest === 0 ? [Math.min(time, cursors[1] - 1), cursors[1]] : [cursors[0], Math.max(time, cursors[0] + 1)];
    onCursorChange([Math.max(0, next[0]), Math.min(60, next[1])]);
  };

  return (
    <section className={`plot-panel ${mini ? "mini" : ""}`}>
      <div className="plot-title">{config.title}</div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        onPointerDown={(event) => updateNearestCursor(event.clientX, event.currentTarget.getBoundingClientRect())}
      >
        <rect x="0" y="0" width={width} height={height} rx="6" className="plot-bg" />
        {bio && config.zone && <rect x={leftPad} y={zoneY1} width={plotWidth} height={zoneY2 - zoneY1} className="bio-zone" />}
        {mini && <rect x={timeToX(cursors[0])} y={topPad} width={timeToX(cursors[1]) - timeToX(cursors[0])} height={plotHeight} className="range-highlight" />}
        {[0, 15, 30, 45, 60].map((time) => (
          <g key={time}>
            <line x1={timeToX(time)} x2={timeToX(time)} y1={topPad} y2={height - bottomPad} className="grid-line" />
            <text x={timeToX(time)} y={height - 7} textAnchor="middle" className="axis-text">{time}</text>
          </g>
        ))}
        <line x1={leftPad} x2={width - rightPad} y1={height - bottomPad} y2={height - bottomPad} className="axis-line" />
        <polyline points={points} className={config.key === "audio" ? "wave-line" : "measure-line"} />
        {cursors.map((cursor) => (
          <line key={cursor} x1={timeToX(cursor)} x2={timeToX(cursor)} y1={topPad} y2={height - bottomPad} className="cursor-line" />
        ))}
        {playhead !== null && <line x1={timeToX(playhead)} x2={timeToX(playhead)} y1={topPad} y2={height - bottomPad} className="playhead-line" />}
        <text x={width - 20} y={height - 7} textAnchor="end" className="axis-text">seconds</text>
      </svg>
      {!running && config.key === "audio" && !mini && (
        <button className="plot-play" onClick={onPlay} aria-label="Play selection">
          <Play size={16} />
        </button>
      )}
      {config.measurement && !mini && (
        <div className="stats-overlay">
          <div>L: {stats.left.toFixed(1)}</div>
          <div>Mean {stats.mean.toFixed(1)} {config.unit} &nbsp; SD {stats.sd.toFixed(1)} &nbsp; Peak {stats.peak.toFixed(1)} {config.unit}</div>
          <div>R: {stats.right.toFixed(1)}</div>
        </div>
      )}
    </section>
  );
}

export { acousticPlots, aeroPlots, computeStats };
