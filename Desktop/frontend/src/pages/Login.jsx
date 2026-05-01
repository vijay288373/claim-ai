import React, { useState } from 'react';
import { POST } from '../api/client';
import { Spinner } from '../components/Shared';

export function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    setLoading(true); setError("");
    try {
      const res = await POST("/auth/login", { email, password });
      if (res.access_token) {
        localStorage.setItem("claimai_token", res.access_token);
        onLogin({ email, role: res.role || "coder", name: res.name || email });
      } else {
        setError(res.detail || res.error || "Invalid credentials");
      }
    } catch (e) { setError("Could not connect to backend"); }
    setLoading(false);
  }

  function demo(role) {
    const demos = { admin: "admin@hospital.com", coder: "coder@hospital.com", rcm: "rcm@hospital.com" };
    setEmail(demos[role]); setPassword("demo1234");
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="login-logo">⚕ ClaimAI</div>
        <div className="login-sub">Hospital-side insurance claims validation agent</div>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-group">
          <label className="form-label">Email</label>
          <input className="form-input" type="email" placeholder="your@hospital.com"
            value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" placeholder="••••••••"
            value={password} onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()} />
        </div>
        <button className="btn btn-primary" style={{ width: "100%", justifyContent: "center", marginBottom: 16 }}
          onClick={handleLogin} disabled={loading}>
          {loading ? <><Spinner /> Signing in…</> : "Sign In"}
        </button>
        <div className="divider" />
        <div style={{ fontSize: 11, color: "var(--text3)", marginBottom: 8 }}>Demo accounts</div>
        <div style={{ display: "flex", gap: 6 }}>
          {["admin","coder","rcm"].map(r => (
            <button key={r} className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: "center" }}
              onClick={() => demo(r)}>{r}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
