import React from 'react';
import { NavLink } from 'react-router-dom';

const NAV = [
  { id: "/",              label: "Dashboard",       icon: "⬛", section: "OVERVIEW" },
  { id: "/claims",        label: "Claims",          icon: "📋", section: "CLAIMS" },
  { id: "/submit",        label: "Submit Claim",    icon: "➕" },
  { id: "/risk",          label: "Risk Dashboard",  icon: "📊", section: "ANALYTICS" },
  { id: "/payers",        label: "Payer Rules",     icon: "🏥" },
  { id: "/notifications", label: "Notifications",   icon: "🔔", section: "SYSTEM" },
  { id: "/system",        label: "System Metrics",  icon: "⚙️" },
];

export function Sidebar({ user, unreadCount, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">⚕ <span>ClaimAI</span></div>
      {NAV.map(n => (
        <div key={n.id}>
          {n.section && <div className="sidebar-section">{n.section}</div>}
          <NavLink 
            to={n.id} 
            className={({ isActive }) => `nav-item${isActive ? " active" : ""}`}
            end={n.id === "/"}
          >
            <span>{n.icon}</span>
            <span>{n.label}</span>
            {n.id === "/notifications" && unreadCount > 0 && (
              <span className="nav-badge">{unreadCount}</span>
            )}
          </NavLink>
        </div>
      ))}
      <div style={{ flex: 1 }} />
      <div className="divider" style={{ margin: "0 12px" }} />
      <div style={{ padding: "12px 20px" }}>
        <div style={{ fontSize: 11, color: "var(--text3)" }}>{user.email}</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text2)" }}>
          <span className="chip" style={{ marginTop: 4 }}>{user.role?.toUpperCase()}</span>
        </div>
        <button className="btn btn-ghost btn-sm" style={{ marginTop: 10, width: "100%", justifyContent: "center" }}
          onClick={onLogout}>Sign Out</button>
      </div>
    </aside>
  );
}
