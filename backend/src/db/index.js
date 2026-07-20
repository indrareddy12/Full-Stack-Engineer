const { Pool } = require('pg');
const config = require('../config');

// In-Memory Database Simulator for fallback when PostgreSQL is not running
const inMemoryDb = {
  agents: [
    {
      id: '8a5f4b23-289c-469b-8bc6-67a36c2132e0',
      name: 'Sarah (Customer Support)',
      voice_id: 'Polly.Aditi-Neural',
      system_prompt: 'You are Sarah, a customer support agent. You are helpful, professional, and patient. Ask the customer about their issues and note them down.',
      welcome_message: 'Hi there! I am Sarah from Avantao Customer Support. How can I help you today?',
      created_at: new Date(Date.now() - 3600000 * 24 * 3) // 3 days ago
    },
    {
      id: 'f27ad10b-58cc-4372-a567-0e02b2c3d479',
      name: 'Rahul (Sales Agent)',
      voice_id: 'Polly.Raveena',
      system_prompt: 'You are Rahul, a friendly sales assistant. Introduce the customer to our cloud migration services and answer their pricing questions.',
      welcome_message: 'Hello, this is Rahul calling from the sales team. Hope you are doing well. Are you interested in cloud migration?',
      created_at: new Date(Date.now() - 3600000 * 24 * 5) // 5 days ago
    }
  ],
  calls: [
    {
      id: '1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d',
      agent_id: '8a5f4b23-289c-469b-8bc6-67a36c2132e0',
      customer_name: 'John Doe',
      phone_number: '+1555123456',
      status: 'completed',
      duration: 142,
      transcript: 'Sarah: Hi there! I am Sarah from Avantao Customer Support. How can I help you today?\nCustomer: Hello, I have an issue with my login credentials. I cannot log into my dashboard.\nSarah: I understand. Let me help you with that. Can you verify your email address?\nCustomer: Yes, it is john.doe@example.com.\nSarah: Thank you. I have sent a password reset link to your email. Please check it.\nCustomer: Perfect, I got it. Thank you so much!\nSarah: You are welcome! Have a great day.',
      summary: 'Customer John Doe called because he could not log in. Agent Sarah verified his email and sent a password reset link, resolving the issue.',
      sentiment: 'Positive',
      created_at: new Date(Date.now() - 3600000 * 4) // 4 hours ago
    },
    {
      id: '2a3b4c5d-6e7f-8a9b-0c1d-2e3f4a5b6c7d',
      agent_id: 'f27ad10b-58cc-4372-a567-0e02b2c3d479',
      customer_name: 'Aarav Sharma',
      phone_number: '+919876543210',
      status: 'completed',
      duration: 85,
      transcript: 'Rahul: Hello, this is Rahul calling from the sales team. Hope you are doing well. Are you interested in cloud migration?\nCustomer: Hi Rahul. Yes, we are considering AWS migration but we are worried about the migration costs.\nRahul: I completely understand. We offer a migration cost calculator and optimization strategies to minimize overhead.\nCustomer: That sounds interesting. Can you email me some brochures?\nRahul: Absolutely! I will send them over right now.\nCustomer: Thank you, bye.\nRahul: Thank you for your time, Aarav.',
      summary: 'Sales call to Aarav Sharma regarding AWS cloud migration. Customer expressed interest but raised concerns about migration costs. Brochure was requested.',
      sentiment: 'Neutral',
      created_at: new Date(Date.now() - 3600000 * 18) // 18 hours ago
    },
    {
      id: '3a4b5c6d-7e8f-9a0b-1c2d-3e4f5a6b7c8d',
      agent_id: '8a5f4b23-289c-469b-8bc6-67a36c2132e0',
      customer_name: 'David Smith',
      phone_number: '+442079460192',
      status: 'failed',
      duration: 0,
      transcript: null,
      summary: 'Call failed because the customer did not answer the phone.',
      sentiment: 'Negative',
      created_at: new Date(Date.now() - 3600000 * 26) // 26 hours ago
    }
  ]
};

let pool = null;
let isMock = false;
let connectionCheckPromise = null;

// Attempt to initialize the real PostgreSQL pool
try {
  pool = new Pool({
    user: config.db.user,
    password: config.db.password,
    host: config.db.host,
    port: config.db.port,
    database: config.db.database,
    connectionTimeoutMillis: 3000 // Timeout fast so we fall back quickly
  });

  // Test the connection immediately
  connectionCheckPromise = pool.query('SELECT NOW()')
    .then(() => {
      console.log('✅ PostgreSQL connected successfully on port', config.db.port);
    })
    .catch((err) => {
      console.warn('⚠️ PostgreSQL connection failed. Falling back to IN-MEMORY DATABASE.');
      console.warn(`Reason: ${err.message}`);
      isMock = true;
    });
} catch (err) {
  console.warn('⚠️ Failed to initialize pg Pool. Falling back to IN-MEMORY DATABASE.');
  isMock = true;
}

/**
 * Executes an SQL query either via pg Pool or the in-memory fallback emulator.
 */
async function query(text, params = []) {
  // Await the connection check if it is active, ensuring isMock is determined first
  if (connectionCheckPromise) {
    try {
      await connectionCheckPromise;
    } catch (e) {
      // Error is already logged in the connection check catch block
    }
  }

  if (!isMock && pool) {
    try {
      return await pool.query(text, params);
    } catch (err) {
      console.warn('⚠️ SQL Query execution failed on PostgreSQL. Query:', text);
      console.error(err);
      throw err;
    }
  }

  // SIMULATION LAYER FOR IN-MEMORY SQL
  const textNormalized = text.replace(/\s+/g, ' ').trim().toLowerCase();

  // 1. GET ALL AGENTS
  if (textNormalized.startsWith('select * from agents order by created_at desc')) {
    const sorted = [...inMemoryDb.agents].sort((a, b) => b.created_at - a.created_at);
    return { rows: sorted, rowCount: sorted.length };
  }

  // 1.5. GET SINGLE AGENT BY ID
  if (textNormalized.startsWith('select * from agents where id =')) {
    const idToFind = params[0];
    const agent = inMemoryDb.agents.find(a => a.id === idToFind);
    return { rows: agent ? [agent] : [], rowCount: agent ? 1 : 0 };
  }

  // 2. INSERT AGENT
  if (textNormalized.startsWith('insert into agents')) {
    const [id, name, voice_id, system_prompt, welcome_message] = params;
    const newAgent = {
      id: id || require('crypto').randomUUID(),
      name,
      voice_id,
      system_prompt,
      welcome_message,
      created_at: new Date()
    };
    inMemoryDb.agents.push(newAgent);
    return { rows: [newAgent], rowCount: 1 };
  }

  // 3. DELETE AGENT
  if (textNormalized.startsWith('delete from agents where id')) {
    const idToDelete = params[0];
    const index = inMemoryDb.agents.findIndex(a => a.id === idToDelete);
    if (index !== -1) {
      const deleted = inMemoryDb.agents.splice(index, 1);
      // Cascade delete calls
      inMemoryDb.calls = inMemoryDb.calls.filter(c => c.agent_id !== idToDelete);
      return { rows: deleted, rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  }

  // 4. GET ALL CALLS WITH JOIN
  if (textNormalized.includes('select c.*, a.name as agent_name from calls c')) {
    const callsWithAgentName = inMemoryDb.calls.map(c => {
      const agent = inMemoryDb.agents.find(a => a.id === c.agent_id);
      return {
        ...c,
        agent_name: agent ? agent.name : 'Unknown Agent'
      };
    }).sort((a, b) => b.created_at - a.created_at);
    return { rows: callsWithAgentName, rowCount: callsWithAgentName.length };
  }

  // 5. INSERT CALL LOG
  if (textNormalized.startsWith('insert into calls')) {
    const [agent_id, customer_name, phone_number, status, duration, transcript, summary, sentiment] = params;
    const newCall = {
      id: require('crypto').randomUUID(),
      agent_id,
      customer_name,
      phone_number,
      status,
      duration: duration || 0,
      transcript,
      summary,
      sentiment,
      created_at: new Date()
    };
    inMemoryDb.calls.push(newCall);
    return { rows: [newCall], rowCount: 1 };
  }

  // 6. ANALYTICS AGGREGATIONS
  if (textNormalized.includes('count(*)') || textNormalized.includes('avg(duration)') || textNormalized.includes('sum(duration)')) {
    const completedCalls = inMemoryDb.calls.filter(c => c.status === 'completed');
    const totalCalls = inMemoryDb.calls.length;
    const totalDuration = completedCalls.reduce((acc, c) => acc + c.duration, 0);
    const avgDuration = completedCalls.length > 0 ? Math.round(totalDuration / completedCalls.length) : 0;
    
    // Sentiment count
    const sentimentCounts = { positive: 0, neutral: 0, negative: 0 };
    inMemoryDb.calls.forEach(c => {
      const s = (c.sentiment || '').toLowerCase();
      if (s === 'positive') sentimentCounts.positive++;
      else if (s === 'negative') sentimentCounts.negative++;
      else sentimentCounts.neutral++;
    });

    const rows = [{
      total_calls: totalCalls.toString(),
      total_duration: totalDuration.toString(),
      avg_duration: avgDuration.toString(),
      positive_count: sentimentCounts.positive.toString(),
      neutral_count: sentimentCounts.neutral.toString(),
      negative_count: sentimentCounts.negative.toString()
    }];
    return { rows, rowCount: 1 };
  }

  throw new Error(`Unsupported simulated SQL command: ${text}`);
}

module.exports = {
  query,
  isMock: () => isMock,
  getPool: () => pool
};
