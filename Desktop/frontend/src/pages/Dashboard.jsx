import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GET } from '../api/client';
import { Loading, StatusPill, RiskBadge, RiskGauge } from '../components/Shared';

export function Dashboard() {
  const navigate = useNavigate();
  const [metrics, setMetrics] = useState(null);
  const [claims, setClaims] = useState([]);
  const [risk, setRisk] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([GET("/metrics"), GET("/risk/dashboard")]).then(([m, r]) => {
      setMetrics(m); setRisk(r); setLoading(false);
    }).catch(() => setLoading(false));
    GET("/claims").then(d => setClaims(Array.isArray(d) ? d.slice(0, 6) : []));
  }, []);

  const M = metrics || { total_claims: 0, validated_today: 0, flagged: 0, avg_risk: 0 };

  const cards = [
    { label: "Total Claims", val: M.total_claims ?? "—", color: "cyan", icon: "📋" },
    { label: "Validated Today", val: M.validated_today ?? "—", color: "green", icon: "✅" },
    { label: "Flagged", val: M.flagged ?? "—", color: "red", icon: "🚩" },
    { label: "Avg Risk Score", val: M.avg_risk != null ? `${M.avg_risk}` : "—", color: "amber", icon: "📊" },
  ];

  return (
    <div>
      {loading && <Loading />}

      <div className="metric-grid">
        {cards.map(c => (
          <div key={c.label} className={`metric-card ${c.color}`}>
            <div className="metric-label">{c.icon} {c.label}</div>
            <div className={`metric-num ${c.color}`}>{c.val}</div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Claims</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/claims")}>View all →</button>
          </div>
          {claims.length === 0 ? (
            <div className="empty">No claims yet. <span style={{ color: "var(--accent)", cursor: "pointer" }}
              onClick={() => navigate("/submit")}>Submit your first →</span></div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead><tr>
                  <th>Claim ID</th><th>Status</th><th>Risk</th>
                </tr></thead>
                <tbody>
                  {claims.map(c => (
                    <tr key={c.claim_id} onClick={() => navigate(`/claims/${c.claim_id}`)}>
                      <td className="td-mono">{c.claim_id?.slice(0,12)}…</td>
                      <td><StatusPill status={c.status} /></td>
                      <td><RiskBadge score={c.risk?.score ?? 0} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Risk Overview</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate("/risk")}>Dashboard →</button>
          </div>
          {risk ? (
            <div style={{ textAlign: "center" }}>
              <RiskGauge score={risk.avg_risk_score ?? 0} />
              <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 12 }}>
                {[
                  { label: "Low Risk", val: risk.low ?? 0, color: "var(--green)" },
                  { label: "Medium", val: risk.medium ?? 0, color: "var(--amber)" },
                  { label: "High Risk", val: risk.high ?? 0, color: "var(--red)" },
                ].map(r => (
                  <div key={r.label} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: r.color, fontFamily: "var(--font-display)" }}>{r.val}</div>
                    <div style={{ fontSize: 10, color: "var(--text3)" }}>{r.label}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : <div className="empty">Run claims to see risk data</div>}
        </div>
      </div>
    </div>
  );
}
