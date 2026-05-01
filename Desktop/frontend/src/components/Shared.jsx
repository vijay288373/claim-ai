import React from 'react';

const STATUS_COLOR = {
  RECEIVED:   { bg: "var(--bg3)", text: "#60A5FA", dot: "#3B82F6" },
  VALIDATING: { bg: "#3B2F00", text: "#FCD34D", dot: "#F59E0B" },
  COMPLETED:  { bg: "#0D3B2E", text: "#34D399", dot: "#10B981" },
  FLAGGED:    { bg: "#3B1212", text: "#F87171", dot: "#EF4444" },
  PENDING:    { bg: "#2D1B4E", text: "#C084FC", dot: "#A855F7" },
};

const RISK_COLOR = (score) => score >= 70 ? "#EF4444" : score >= 40 ? "#F59E0B" : "#10B981";

export function StatusPill({ status }) {
  const c = STATUS_COLOR[status] || { bg: "var(--bg3)", text: "var(--text2)", dot: "var(--text3)" };
  return (
    <span className="status-pill" style={{ background: c.bg, color: c.text }}>
      <span className="status-dot" style={{ background: c.dot }} />
      {status}
    </span>
  );
}

export function Spinner() { 
  return <div className="spinner" />; 
}

export function Loading() {
  return <div className="loading"><Spinner /> Loading…</div>;
}

export function RiskBadge({ score }) {
  const color = RISK_COLOR(score);
  const label = score >= 70 ? "HIGH" : score >= 40 ? "MEDIUM" : "LOW";
  return (
    <span style={{
      background: `${color}18`, color, border: `1px solid ${color}44`,
      padding: "3px 10px", borderRadius: 4, fontSize: 11, fontWeight: 700,
      fontFamily: "var(--font-mono)", display: "inline-flex", alignItems: "center", gap: 5
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, display: "inline-block" }} />
      {score}/100 · {label}
    </span>
  );
}

export function RiskGauge({ score }) {
  const color = RISK_COLOR(score);
  const pct = score / 100;
  const r = 44, cx = 50, cy = 50;
  const circ = 2 * Math.PI * r;
  const dash = pct * circ * 0.75;
  const offset = circ * 0.125;
  return (
    <svg width={120} height={90} viewBox="0 0 100 80">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--bg3)" strokeWidth={8}
        strokeDasharray={`${circ * 0.75} ${circ * 0.25}`}
        strokeDashoffset={-circ * 0.125} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={8}
        strokeDasharray={`${dash} ${circ - dash}`}
        strokeDashoffset={-offset} strokeLinecap="round"
        style={{ transition: "stroke-dasharray 0.8s ease" }} />
      <text x={cx} y={cy + 4} textAnchor="middle" fill={color}
        style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 800 }}>{score}</text>
      <text x={cx} y={cy + 18} textAnchor="middle" fill="var(--text3)"
        style={{ fontFamily: "var(--font-sans)", fontSize: 8 }}>RISK SCORE</text>
    </svg>
  );
}
