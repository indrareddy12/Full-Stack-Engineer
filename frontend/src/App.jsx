import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import KPICards from './components/KPICards';
import AgentConfig from './components/AgentConfig';
import CallSimulator from './components/CallSimulator';
import CallHistory from './components/CallHistory';
import CallDetailsModal from './components/CallDetailsModal';

function Dashboard() {
  const [selectedCall, setSelectedCall] = useState(null);

  return (
    <div className="app-container">
      {/* Premium Header */}
      <header className="header">
        <div className="brand">
          <div className="brand-logo">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 0 0 6-6v-1.5m-6 7.5a6 6 0 0 1-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 0 1-3-3V4.5a3 3 0 1 1 6 0v8.25a3 3 0 0 1-3 3Z" />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">VoxAgent AI</h1>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Enterprise AI Voice Analytics Platform</span>
          </div>
        </div>

        <div className="system-status">
          <div className="status-dot" />
          <span>Telephony Service: Active</span>
        </div>
      </header>

      {/* Analytics KPIs Section */}
      <KPICards />

      {/* Main Grid Workspace */}
      <div className="workspace-grid">
        {/* Left Hand Column: Bots & Configurations */}
        <AgentConfig />

        {/* Right Hand Column: Dialing console & Call Log history */}
        <div className="content-area">
          <CallSimulator />
          <CallHistory onSelectCall={setSelectedCall} />
        </div>
      </div>

      {/* Detailed Side Panel Drawer Modal */}
      {selectedCall && (
        <CallDetailsModal 
          call={selectedCall} 
          onClose={() => setSelectedCall(null)} 
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}
