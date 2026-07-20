import React from 'react';

export default function CallDetailsModal({ call, onClose }) {
  if (!call) return null;

  // Split transcript by line and parse into bubbles if available
  const renderTranscriptBubbles = () => {
    if (!call.transcript) {
      return (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>
          No transcript available for this call status.
        </div>
      );
    }

    const lines = call.transcript.split('\n');
    return lines.map((line, idx) => {
      const isAgent = line.startsWith('Sarah') || line.startsWith('Rahul') || line.includes(':') && !line.startsWith('Customer');
      const parts = line.split(':');
      const sender = parts[0] || 'Unknown';
      const text = parts.slice(1).join(':').trim();

      return (
        <div key={idx} className={`bubble ${isAgent ? 'bubble-agent' : 'bubble-customer'}`} style={{ maxWidth: '90%', margin: '0.4rem 0' }}>
          <strong style={{ fontSize: '0.7rem', display: 'block', marginBottom: '0.2rem', color: isAgent ? 'var(--secondary)' : 'var(--text-muted)' }}>
            {sender}
          </strong>
          {text || line}
        </div>
      );
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Call Details</h3>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        {/* Section 1: Customer Metadata */}
        <div className="detail-section" style={{ background: 'rgba(255,255,255,0.02)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>{call.customer_name}</span>
            <span className={`badge badge-${call.sentiment.toLowerCase()}`}>{call.sentiment} Sentiment</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <div><strong>Phone:</strong> {call.phone_number}</div>
            <div><strong>Agent Connected:</strong> {call.agent_name || 'N/A'}</div>
            <div><strong>Duration:</strong> {call.duration} seconds</div>
            <div><strong>Date & Time:</strong> {new Date(call.created_at).toLocaleString()}</div>
          </div>
        </div>

        {/* Section 2: AI Summary */}
        <div className="detail-section">
          <h4 className="detail-section-title">AI Summary & Assessment</h4>
          <div className="summary-box">
            {call.summary || 'Summary processing queued...'}
          </div>
        </div>

        {/* Section 3: Full Transcript */}
        <div className="detail-section" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <h4 className="detail-section-title">Call Audio Transcription</h4>
          <div className="transcript-area" style={{ flexGrow: 1, overflowY: 'auto' }}>
            {renderTranscriptBubbles()}
          </div>
        </div>

        {/* Section 4: Telemetry Delivery */}
        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border-glass)', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{width: 16, height: 16, color: 'var(--color-positive)'}}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" />
          </svg>
          SendGrid supervisor email notification: DISPATCHED SUCCESSFULLY
        </div>
      </div>
    </div>
  );
}
