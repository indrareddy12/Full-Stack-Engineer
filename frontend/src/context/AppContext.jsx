import React, { createContext, useState, useEffect, useContext } from 'react';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [agents, setAgents] = useState([]);
  const [calls, setCalls] = useState([]);
  const [analytics, setAnalytics] = useState({
    totalCalls: 0,
    totalDurationMinutes: 0,
    averageDurationSeconds: 0,
    sentimentBreakdown: { positive: 0, neutral: 0, negative: 0 }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Active call simulation state
  const [activeSim, setActiveSim] = useState({
    status: 'idle', // 'idle' | 'ringing' | 'in-progress' | 'completed' | 'failed'
    customerName: '',
    phoneNumber: '',
    liveTranscript: []
  });

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const [agentsRes, callsRes, analyticsRes] = await Promise.all([
        fetch('/api/agents').then(res => res.json()),
        fetch('/api/calls').then(res => res.json()),
        fetch('/api/analytics').then(res => res.json())
      ]);

      if (agentsRes.success) setAgents(agentsRes.data);
      if (callsRes.success) setCalls(callsRes.data);
      if (analyticsRes.success) setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Could not connect to the backend server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Configure new voice agent
  const createAgent = async (agentData) => {
    try {
      const res = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(agentData)
      });
      const data = await res.json();
      if (data.success) {
        setAgents(prev => [data.data, ...prev]);
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (err) {
      return { success: false, error: 'Database connection failed.' };
    }
  };

  // Delete voice agent config
  const deleteAgent = async (id) => {
    try {
      const res = await fetch(`/api/agents/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setAgents(prev => prev.filter(a => a.id !== id));
        fetchData(); // Refresh calls/analytics since cascading delete removes logs
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (err) {
      return { success: false, error: 'Request failed.' };
    }
  };

  // Trigger Outbound Voice Call (starts real webhook simulation)
  const triggerCall = async (callData) => {
    try {
      const res = await fetch('/api/calls/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(callData)
      });
      const data = await res.json();
      
      if (data.success) {
        // Start frontend UI simulation sequence
        startFrontendSimulation(callData, data.data.agent_id);
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (err) {
      return { success: false, error: 'Failed to initiate outbound call.' };
    }
  };

  // Run the frontend typing-bubble conversation simulator
  const startFrontendSimulation = (callData, agentId) => {
    const agent = agents.find(a => a.id === agentId) || { name: 'AI Agent', welcome_message: 'Hello!' };
    
    // Set simulator to Ringing state
    setActiveSim({
      status: 'ringing',
      customerName: callData.customer_name,
      phoneNumber: callData.phone_number,
      liveTranscript: [{ sender: 'system', text: `📞 Dialing ${callData.customer_name} (${callData.phone_number})...` }]
    });

    // 1. Ring for 2 seconds, then connect
    setTimeout(() => {
      setActiveSim(prev => ({
        ...prev,
        status: 'in-progress',
        liveTranscript: [
          ...prev.liveTranscript,
          { sender: 'system', text: '✅ Call connected. Handshaking WebRTC media stream...' },
          { sender: 'agent', text: agent.welcome_message }
        ]
      }));

      // Define standard chat dialogue bubbles to sequence
      const happyDialogue = [
        { sender: 'customer', text: `Hi! Yes, I wanted to follow up on the status of my account activation.` },
        { sender: 'agent', text: `Absolutely, I can help you with that. Could you please confirm your name?` },
        { sender: 'customer', text: `Yes, my name is ${callData.customer_name}.` },
        { sender: 'agent', text: `Thank you. I see your account activation is complete. All systems are operational.` },
        { sender: 'customer', text: `Oh that is wonderful news! Thank you for the quick check.` },
        { sender: 'agent', text: `You are very welcome! Is there anything else I can assist you with?` },
        { sender: 'customer', text: `No, that is all. Have a great day!` },
        { sender: 'agent', text: `You too, goodbye!` }
      ];

      const negativeDialogue = [
        { sender: 'customer', text: `Actually, no, I am very upset. I received an invoice charging me twice for the same subscription!` },
        { sender: 'agent', text: `Oh, I am extremely sorry to hear that. Let me look up your billing dashboard right away. What is your email?` },
        { sender: 'customer', text: `It is ${callData.customer_name.toLowerCase().replace(/\s+/g, '')}@test.com. This is unacceptable!` },
        { sender: 'agent', text: `I have verified the charge. I see the duplicate invoice and have initiated a refund. It will reflect in 3 days.` },
        { sender: 'customer', text: `Fine, but please make sure this doesn't happen again. It was a waste of my time.` },
        { sender: 'agent', text: `Understood. I will escalate this to billing operations. Thank you for notifying us. Goodbye.` }
      ];

      const dialogue = callData.trigger_negative ? negativeDialogue : happyDialogue;
      let lineIndex = 0;

      // Print dialogue line by line
      const interval = setInterval(() => {
        if (lineIndex < dialogue.length) {
          setActiveSim(prev => ({
            ...prev,
            liveTranscript: [...prev.liveTranscript, dialogue[lineIndex]]
          }));
          lineIndex++;
        } else {
          clearInterval(interval);
          
          // Complete call simulation
          setActiveSim(prev => ({
            ...prev,
            status: 'completed',
            liveTranscript: [...prev.liveTranscript, { sender: 'system', text: '🛑 Call hung up. Post-call analysis complete. Notification email dispatched.' }]
          }));

          // Trigger data refresh to sync new call log & updated dashboard metrics
          setTimeout(() => {
            fetchData();
            // Go idle after 3 seconds showing complete status
            setTimeout(() => {
              setActiveSim(prev => ({ ...prev, status: 'idle', liveTranscript: [] }));
            }, 3000);
          }, 1000);
        }
      }, 1500);

    }, 2000);
  };

  return (
    <AppContext.Provider value={{
      agents,
      calls,
      analytics,
      loading,
      error,
      activeSim,
      fetchData,
      createAgent,
      deleteAgent,
      triggerCall
    }}>
      {children}
    </AppContext.Provider>
  );
};
