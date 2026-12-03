import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import './App.css';
import {
  INITIAL_APPS,
  INITIAL_ACCESS_REQUESTS,
  INITIAL_EVENTS,
  ROLE_POLICIES,
  canRoleEnableApp,
} from './data/rbacData';

const RISK_COLORS = {
  Low: '#0ded19',
  Medium: '#FFA70F',
  High: '#FF0004',
};

const STORAGE_KEY = 'rbac_simulator_state_v1';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const saved = loadSavedState();

  const [selectedRole, setSelectedRole] = useState(
    saved?.selectedRole && ROLE_POLICIES[saved.selectedRole]
      ? saved.selectedRole
      : 'Intern'
  );
  const [apps, setApps] = useState(saved?.apps || INITIAL_APPS);
  const [requests, setRequests] = useState(
    saved?.requests || INITIAL_ACCESS_REQUESTS
  );
  const [events, setEvents] = useState(saved?.events || INITIAL_EVENTS);
  const [policyAlert, setPolicyAlert] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ selectedRole, apps, requests, events })
      );
    } catch {
      // Ignore storage errors
    }
  }, [selectedRole, apps, requests, events]);

  function getTimestamp() {
    return new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  function appendEvent(event, description) {
    setEvents((prev) => [
      {
        id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        time: getTimestamp(),
        event,
        description,
      },
      ...prev,
    ]);
  }

  function handleSelectRole(nextRole) {
    if (!ROLE_POLICIES[nextRole] || nextRole === selectedRole) return;

    setSelectedRole(nextRole);
    setPolicyAlert(null);
    appendEvent(
      'ROLE_SWITCH',
      `Switched active role to ${nextRole} (maxRisk: ${ROLE_POLICIES[nextRole].maxRisk}).`
    );
  }

  function handleAppAction(app, nextStatus) {
    const time = getTimestamp();

    if (nextStatus === 'Allowed') {
      const check = canRoleEnableApp(selectedRole, app.risk);
      if (!check.allowed) {
        setPolicyAlert(check.reason);
        appendEvent('DENIED_ESCALATION', check.reason);
        return;
      }
    }

    setPolicyAlert(null);
    setApps((prev) =>
      prev.map((item) =>
        item.id === app.id
          ? { ...item, status: nextStatus, lastRun: `Today ${time}` }
          : item
      )
    );

    appendEvent(
      nextStatus === 'Allowed' ? 'ACCESS_ALLOWED' : 'ACCESS_BLOCKED',
      `${selectedRole} set ${app.name} (${app.risk}) to ${nextStatus}.`
    );
  }

  function handleRequestDecision(req, decision) {
    const time = getTimestamp();

    if (decision === 'Approved') {
      const check = canRoleEnableApp(selectedRole, req.risk);
      if (!check.allowed) {
        setPolicyAlert(`Cannot approve request: ${check.reason}`);
        appendEvent(
          'APPROVAL_DENIED',
          `${selectedRole} blocked from approving ${req.appName} (${req.risk}).`
        );
        return;
      }

      setApps((prev) =>
        prev.map((app) =>
          app.id === req.appId
            ? { ...app, status: 'Allowed', lastRun: `Today ${time}` }
            : app
        )
      );
    }

    setPolicyAlert(null);
    setRequests((prev) => prev.filter((item) => item.id !== req.id));
    appendEvent(
      decision === 'Approved' ? 'REQ_APPROVED' : 'REQ_DENIED',
      `${selectedRole} ${decision.toLowerCase()} ${req.requester} for ${req.appName}.`
    );
  }

  function handleResetDemo() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setSelectedRole('Intern');
    setApps(INITIAL_APPS);
    setRequests(INITIAL_ACCESS_REQUESTS);
    setEvents(INITIAL_EVENTS);
    setPolicyAlert(null);
  }

  function handleExportAuditLog() {
    const blob = new Blob([JSON.stringify(events, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rbac-audit-log-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const activePolicy = ROLE_POLICIES[selectedRole];

  return (
    <div className="app-shell">
      <Header selectedRole={selectedRole} onSelectRole={handleSelectRole} />
      <Sidebar />

      {policyAlert && (
        <div
          role="alert"
          style={{
            position: 'fixed',
            top: '3.75rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1100,
            backgroundColor: '#3b0d11',
            border: '1px solid #FF0004',
            color: '#ffd6d6',
            padding: '8px 16px',
            borderRadius: '6px',
            fontWeight: 'bold',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.45)',
          }}
        >
          ⚠ Policy Violation: {policyAlert}
        </div>
      )}

      {/* Main Content - Application List */}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingRight: '2rem',
        }}
      >
        <h2 className="title">
          Application List — {selectedRole} (Max Risk: {activePolicy.maxRisk})
        </h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" className="allow" onClick={handleExportAuditLog}>
            Export Audit Log
          </button>
          <button type="button" className="block" onClick={handleResetDemo}>
            Reset Demo
          </button>
        </div>
      </div>

      <div className="parent">
        <div className="div1"><b>Application</b></div>
        <div className="div2"><b>Status</b></div>
        <div className="div3"><b>Action</b></div>
        <div className="div4"><b>Last Run</b></div>
        <div className="div5"><b>Risk</b></div>

        {apps.map((app) => (
          <React.Fragment key={app.id}>
            <div title={app.reason}>{app.name}</div>
            <div>{app.status}</div>
            <div>
              <button
                type="button"
                className="allow"
                onClick={() => handleAppAction(app, 'Allowed')}
              >
                Allow
              </button>
              <button
                type="button"
                className="block"
                onClick={() => handleAppAction(app, 'Blocked')}
              >
                Block
              </button>
            </div>
            <div>{app.lastRun}</div>
            <div>
              <button
                type="button"
                className="risk"
                style={{ backgroundColor: RISK_COLORS[app.risk] }}
              >
                {app.risk}
              </button>
            </div>
          </React.Fragment>
        ))}
      </div>

      <div className="tab">
        <div className="tabinfo">
          <h2 className="word">Events</h2>
          <div className="pparent">
            {events.slice(0, 6).map((evt) => (
              <React.Fragment key={evt.id}>
                <div>{evt.time}</div>
                <div><b>{evt.event}</b></div>
                <div>{evt.description}</div>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="tabinfo">
          <h2 className="word">Access Requests</h2>
          <div className="pparent">
            {requests.length === 0 ? (
              <div style={{ gridColumn: '1 / -1' }}>No pending access requests.</div>
            ) : (
              requests.map((req) => (
                <React.Fragment key={req.id}>
                  <div>{req.requestedAt}</div>
                  <div><b>{req.appName}</b> ({req.risk})</div>
                  <div>
                    {req.requester} —{' '}
                    <button
                      type="button"
                      className="allow"
                      onClick={() => handleRequestDecision(req, 'Approved')}
                    >
                      Approve
                    </button>{' '}
                    <button
                      type="button"
                      className="block"
                      onClick={() => handleRequestDecision(req, 'Denied')}
                    >
                      Deny
                    </button>
                  </div>
                </React.Fragment>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
