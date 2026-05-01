import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BASE_URL } from '../api/client';

const pageTitle = {
  "/": "Dashboard", "/claims": "All Claims", "/submit": "Submit Claim",
  "/risk": "Risk Dashboard", "/payers": "Payer Rules",
  "/notifications": "Notifications", "/system": "System Metrics",
};

export function Topbar({ user, unreadCount }) {
  const navigate = useNavigate();
  const location = useLocation();
  
  let title = pageTitle[location.pathname];
  if (location.pathname.startsWith('/claims/')) title = "Claim Detail";

  return (
    <div className="topbar">
      <div className="topbar-title">{title || "ClaimAI"}</div>
      <span className="topbar-badge">{BASE_URL}</span>
      <button className="topbar-icon-btn" onClick={() => navigate("/notifications")} title="Notifications">
        🔔
        {unreadCount > 0 && <span className="notif-dot" />}
      </button>
      <div style={{ width: 34, height: 34, borderRadius: 8, background: "var(--accentDim)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 14, fontWeight: 700, color: "#fff" }}>
        {user.email?.[0]?.toUpperCase()}
      </div>
    </div>
  );
}
