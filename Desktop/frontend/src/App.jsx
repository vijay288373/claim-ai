import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { GET } from './api/client';

// Stub pages for demonstration
const StubPage = ({ title }) => (
  <div className="empty">
    <div style={{ fontSize: 40, marginBottom: 10 }}>🚧</div>
    {title} page is under construction.
  </div>
);

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("claimai_token");
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      return { email: payload.sub || payload.email, role: payload.role || "coder", name: payload.name };
    } catch { return null; }
  });
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      GET("/notifications").then(d => {
        if (Array.isArray(d)) setUnreadCount(d.filter(n => !n.read).length);
      });
    }
  }, [user]);

  function handleLogin(u) { 
    setUser(u); 
    navigate("/");
  }
  
  function handleLogout() { 
    localStorage.removeItem("claimai_token"); 
    setUser(null); 
    navigate("/login");
  }

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<Login onLogin={handleLogin} />} />
      </Routes>
    );
  }

  return (
    <div className="claimai-root">
      <Sidebar user={user} unreadCount={unreadCount} onLogout={handleLogout} />
      <main className="main">
        <Topbar user={user} unreadCount={unreadCount} />
        <div className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/claims" element={<StubPage title="All Claims" />} />
            <Route path="/claims/:id" element={<StubPage title="Claim Detail" />} />
            <Route path="/submit" element={<StubPage title="Submit Claim" />} />
            <Route path="/risk" element={<StubPage title="Risk Dashboard" />} />
            <Route path="/payers" element={<StubPage title="Payer Rules" />} />
            <Route path="/notifications" element={<StubPage title="Notifications" />} />
            <Route path="/system" element={<StubPage title="System Metrics" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
