import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function CallSimulator() {
  const { agents, triggerCall, activeSim } = useApp();

  const [selectedAgent, setSelectedAgent] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [triggerNegative, setTriggerNegative] = useState(false);
  const [loadingCall, setLoadingCall] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-fill first agent if available
  React.useEffect(() => {
    if (agents.length > 0 && !selectedAgent) {
      setSelectedAgent(agents[0].id);
    }
  }, [agents, selectedAgent]);

  const handleDial = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    
    if (!selectedAgent) {
      setErrorMsg('Please configure and select a voice agent first.');
      return;
    }

    setLoadingCall(true);
    const res = await triggerCall({
      agent_id: selectedAgent,
      customer_name: customerName.trim(),
      phone_number: phoneNumber.trim(),
      trigger_negative: triggerNegative
    });
    setLoadingCall(false);

    if (res.success) {
      // Clear dial fields
      setCustomerName('');
      setPhoneNumber('');
      setTriggerNegative(false);
    } else {
      setErrorMsg(res.error || 'Failed to trigger call.');
    }
  };

  return (
    <div className="glass-panel simulator-panel">
      <div className="simulator-header">
        <h3 className="form-title" style={{ margin: 0 }}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{width: 22, height: 22, color: 'var(--primary)'}}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75 16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z" />
          </svg>
          Outbound Calling Console
        </h3>
        
        {activeSim.status !== 'idle' && (
          <div className="simulator-state">
            <div className={`sim-state-indicator ${activeSim.status}`} />
            <span style={{ textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>
              {activeSim.status}
            </span>
          </div>
        )}
      </div>

      <div className="sim-grid">
        {/* Dial Panel Form */}
        <div>
          {errorMsg && (
            <div style={{ color: 'var(--color-negative)', fontSize: '0.8rem', marginBottom: '1rem', background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              {errorMsg}
            </div>
          )}
          
          <form onSubmit={handleDial}>
            <div className="form-group">
              <label className="form-label">Select Active Voice Bot</label>
              <select 
                className="form-select"
                value={selectedAgent}
                onChange={e => setSelectedAgent(e.target.value)}
                required
              >
                {agents.length === 0 ? (
                  <option value="">-- No Agents Configured --</option>
                ) : (
                  agents.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))
                )}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Customer Full Name</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. John Doe, Amit Patel"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                required
                disabled={activeSim.status !== 'idle'}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Customer Phone Number</label>
              <input 
                type="tel" 
                className="form-input" 
                placeholder="e.g. +919876543210"
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                required
                disabled={activeSim.status !== 'idle'}
              />
            </div>

            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '1.25rem 0' }}>
              <input 
                type="checkbox" 
                id="triggerNeg"
                style={{ width: 16, height: 16, cursor: 'pointer' }}
                checked={triggerNegative}
                onChange={e => setTriggerNegative(e.target.checked)}
                disabled={activeSim.status !== 'idle'}
              />
              <label htmlFor="triggerNeg" className="form-label" style={{ margin: 0, cursor: 'pointer' }}>
                Simulate Negative Sentiment / Angry Customer
              </label>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loadingCall || activeSim.status !== 'idle'}
              style={{
                background: activeSim.status !== 'idle' 
                  ? 'rgba(255, 255, 255, 0.03)' 
                  : 'linear-gradient(135deg, var(--primary), var(--secondary))',
                borderColor: activeSim.status !== 'idle' ? 'var(--border-glass)' : 'transparent',
                color: activeSim.status !== 'idle' ? 'var(--text-muted)' : 'white'
              }}
            >
              {activeSim.status !== 'idle' ? 'Call Session in Progress...' : 'Initiate Outbound Call'}
            </button>
          </form>
        </div>

        {/* Live Audio & Transcript visualizer */}
        <div className="live-feed">
          <div className="live-transcript-box">
            {activeSim.status === 'idle' ? (
              <div style={{ margin: 'auto', textAlign: 'center', color: 'var(--text-muted)' }}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{width: 48, height: 48, margin: '0 auto 1rem', opacity: 0.3}}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
                </svg>
                <p style={{ fontSize: '0.85rem' }}>Dial a customer to view real-time voice transcripts and WebRTC audio status.</p>
              </div>
            ) : (
              activeSim.liveTranscript.map((bubble, i) => {
                if (bubble.sender === 'system') {
                  return (
                    <div key={i} className="bubble bubble-system">
                      {bubble.text}
                    </div>
                  );
                }
                return (
                  <div key={i} className={`bubble ${bubble.sender === 'agent' ? 'bubble-agent' : 'bubble-customer'}`}>
                    <strong style={{ fontSize: '0.75rem', display: 'block', marginBottom: '0.2rem', color: bubble.sender === 'agent' ? 'var(--secondary)' : 'var(--text-muted)' }}>
                      {bubble.sender === 'agent' ? 'AI Voice Agent' : 'Customer'}
                    </strong>
                    {bubble.text}
                  </div>
                );
              })
            )}
          </div>

          {/* Glowing waveform graphic when call is talking */}
          {activeSim.status === 'in-progress' && (
            <div className="waveform-container">
              <div className="waveform-bar animate"></div>
              <div className="waveform-bar animate"></div>
              <div className="waveform-bar animate"></div>
              <div className="waveform-bar animate"></div>
              <div className="waveform-bar animate"></div>
              <div className="waveform-bar animate"></div>
              <div className="waveform-bar animate"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
