import React from 'react';
import { useApp } from '../context/AppContext';

export default function KPICards() {
  const { analytics } = useApp();
  
  const positivePct = analytics.totalCalls > 0 
    ? Math.round((analytics.sentimentBreakdown.positive / analytics.totalCalls) * 100)
    : 0;

  return (
    <div className="kpi-grid">
      {/* Metric 1: Total Calls */}
      <div className="glass-panel kpi-card">
        <span className="kpi-title">Total AI Calls</span>
        <div className="kpi-value-container">
          <span className="kpi-value">{analytics.totalCalls}</span>
          <div className="kpi-icon">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{width: 22, height: 22}}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.824-1.802-5.14-4.117-6.942-6.942l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Metric 2: Total Duration */}
      <div className="glass-panel kpi-card">
        <span className="kpi-title">Talk Time (Min)</span>
        <div className="kpi-value-container">
          <span className="kpi-value">{analytics.totalDurationMinutes}m</span>
          <div className="kpi-icon">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{width: 22, height: 22}}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Metric 3: Average Duration */}
      <div className="glass-panel kpi-card">
        <span className="kpi-title">Avg Call Duration</span>
        <div className="kpi-value-container">
          <span className="kpi-value">{analytics.averageDurationSeconds}s</span>
          <div className="kpi-icon">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{width: 22, height: 22}}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Metric 4: Positive Sentiment Rate */}
      <div className="glass-panel kpi-card">
        <span className="kpi-title">Positive Rate</span>
        <div className="kpi-value-container">
          <span className="kpi-value">{positivePct}%</span>
          <div className="kpi-icon">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" style={{width: 22, height: 22}}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75Zm-.375 0h.008v.015h-.008V9.75Z" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
