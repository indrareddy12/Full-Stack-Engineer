import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export default function CallHistory({ onSelectCall }) {
  const { calls } = useApp();
  const [filter, setFilter] = useState('all');

  const filteredCalls = calls.filter(call => {
    if (filter === 'all') return true;
    return call.sentiment.toLowerCase() === filter;
  });

  return (
    <div className="glass-panel logs-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 className="form-title" style={{ margin: 0 }}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{width: 22, height: 22, color: 'var(--primary)'}}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 17.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
          </svg>
          Outbound Logs & Transcripts
        </h3>

        {/* Sentiment filters */}
        <div style={{ display: 'flex', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.25rem', borderRadius: '8px', border: '1px solid var(--border-glass)' }}>
          {['all', 'positive', 'neutral', 'negative'].map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              style={{
                background: filter === cat ? 'var(--primary)' : 'transparent',
                color: filter === cat ? 'white' : 'var(--text-muted)',
                border: 'none',
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.75rem',
                fontWeight: '600',
                textTransform: 'capitalize',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="table-container">
        <table className="logs-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Phone</th>
              <th>Agent</th>
              <th>Status</th>
              <th>Duration</th>
              <th>Sentiment</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {filteredCalls.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No call logs match this selection.
                </td>
              </tr>
            ) : (
              filteredCalls.map(call => (
                <tr key={call.id} onClick={() => onSelectCall(call)}>
                  <td style={{ fontWeight: 600 }}>{call.customer_name}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{call.phone_number}</td>
                  <td>{call.agent_name || 'N/A'}</td>
                  <td>
                    <span className={`badge badge-${call.status}`}>
                      {call.status}
                    </span>
                  </td>
                  <td>{call.duration}s</td>
                  <td>
                    <span className={`badge badge-${call.sentiment.toLowerCase()}`}>
                      {call.sentiment}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                    {new Date(call.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                    {new Date(call.created_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
