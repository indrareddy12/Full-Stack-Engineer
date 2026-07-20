import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function AgentConfig() {
  const { agents, createAgent, deleteAgent } = useApp();
  
  const [name, setName] = useState('');
  const [voiceId, setVoiceId] = useState('Polly.Aditi-Neural');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [welcomeMessage, setWelcomeMessage] = useState('');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [loadingForm, setLoadingForm] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoadingForm(true);

    const agentData = {
      name: name.trim(),
      voice_id: voiceId,
      system_prompt: systemPrompt.trim(),
      welcome_message: welcomeMessage.trim()
    };

    const res = await createAgent(agentData);
    setLoadingForm(false);

    if (res.success) {
      // Reset form
      setName('');
      setSystemPrompt('');
      setWelcomeMessage('');
    } else {
      setErrorMsg(res.error || 'Failed to configure agent.');
    }
  };

  return (
    <div className="sidebar">
      {/* Configure Agent Form */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 className="form-title">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{width: 20, height: 20, color: 'var(--primary)'}}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.43l-1.003.828c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.43l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          </svg>
          Configure Agent
        </h3>
        
        <form onSubmit={handleSubmit}>
          {errorMsg && (
            <div style={{ color: 'var(--color-negative)', fontSize: '0.8rem', marginBottom: '1rem', background: 'rgba(239, 68, 68, 0.1)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              {errorMsg}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Agent Name</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Sarah, Priya" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Voice Accent</label>
            <select 
              className="form-select" 
              value={voiceId} 
              onChange={e => setVoiceId(e.target.value)}
            >
              <option value="Polly.Aditi-Neural">English (Indian Accent - Aditi)</option>
              <option value="Polly.Raveena">English (Indian Accent - Raveena)</option>
              <option value="Polly.Kendra">English (US Accent - Female)</option>
              <option value="Polly.Joey">English (US Accent - Male)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">System Prompt (AI Brain)</label>
            <textarea 
              className="form-textarea" 
              placeholder="Explain how the AI should behave..." 
              value={systemPrompt} 
              onChange={e => setSystemPrompt(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Welcome Message (First line)</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="Hello! How can I assist you today?" 
              value={welcomeMessage} 
              onChange={e => setWelcomeMessage(e.target.value)} 
              required 
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loadingForm}
          >
            {loadingForm ? 'Configuring...' : 'Deploy Agent Config'}
          </button>
        </form>
      </div>

      {/* List of Active Configured Agents */}
      <div className="glass-panel" style={{ padding: '1.5rem' }}>
        <h3 className="form-title">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{width: 20, height: 20, color: 'var(--secondary)'}}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" />
          </svg>
          Deployed Agents ({agents.length})
        </h3>
        
        <div className="agents-container">
          {agents.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem 0' }}>No agents deployed. Use the form above to deploy one.</p>
          ) : (
            agents.map(agent => (
              <div className="agent-item" key={agent.id}>
                <div className="agent-meta">
                  <span className="agent-name">{agent.name}</span>
                  <span className="agent-voice-tag">{agent.voice_id.split('.')[1] || agent.voice_id}</span>
                </div>
                <p className="agent-prompt-preview">{agent.system_prompt}</p>
                <button 
                  onClick={() => deleteAgent(agent.id)} 
                  className="btn btn-danger" 
                  style={{ padding: '0.4rem 1rem', fontSize: '0.8rem' }}
                >
                  Remove Config
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
