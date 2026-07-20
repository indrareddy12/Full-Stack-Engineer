const db = require('./index');

const schemaSql = `
-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop existing tables for a clean slate during setup (optional, but let's use IF NOT EXISTS)
CREATE TABLE IF NOT EXISTS agents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    voice_id VARCHAR(50) NOT NULL,
    system_prompt TEXT NOT NULL,
    welcome_message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id UUID NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'initiated',
    duration INTEGER DEFAULT 0,
    transcript TEXT,
    summary TEXT,
    sentiment VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_agent
        FOREIGN KEY (agent_id) 
        REFERENCES agents(id) 
        ON DELETE CASCADE
);
`;

const seedSql = `
-- Seed default agents
INSERT INTO agents (id, name, voice_id, system_prompt, welcome_message) VALUES
('8a5f4b23-289c-469b-8bc6-67a36c2132e0', 'Sarah (Customer Support)', 'Polly.Aditi-Neural', 'You are Sarah, a customer support agent. You are helpful, professional, and patient. Ask the customer about their issues and note them down.', 'Hi there! I am Sarah from Avantao Customer Support. How can I help you today?'),
('f27ad10b-58cc-4372-a567-0e02b2c3d479', 'Rahul (Sales Agent)', 'Polly.Raveena', 'You are Rahul, a friendly sales assistant. Introduce the customer to our cloud migration services and answer their pricing questions.', 'Hello, this is Rahul calling from the sales team. Hope you are doing well. Are you interested in cloud migration?')
ON CONFLICT (name) DO NOTHING;

-- Seed default completed call logs
INSERT INTO calls (id, agent_id, customer_name, phone_number, status, duration, transcript, summary, sentiment) VALUES
('1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d', '8a5f4b23-289c-469b-8bc6-67a36c2132e0', 'John Doe', '+1555123456', 'completed', 142, 
'Sarah: Hi there! I am Sarah from Avantao Customer Support. How can I help you today?\nCustomer: Hello, I have an issue with my login credentials. I cannot log into my dashboard.\nSarah: I understand. Let me help you with that. Can you verify your email address?\nCustomer: Yes, it is john.doe@example.com.\nSarah: Thank you. I have sent a password reset link to your email. Please check it.\nCustomer: Perfect, I got it. Thank you so much!\nSarah: You are welcome! Have a great day.',
'Customer John Doe called because he could not log in. Agent Sarah verified his email and sent a password reset link, resolving the issue.', 'Positive'),

('2a3b4c5d-6e7f-8a9b-0c1d-2e3f4a5b6c7d', 'f27ad10b-58cc-4372-a567-0e02b2c3d479', 'Aarav Sharma', '+919876543210', 'completed', 85,
'Rahul: Hello, this is Rahul calling from the sales team. Hope you are doing well. Are you interested in cloud migration?\nCustomer: Hi Rahul. Yes, we are considering AWS migration but we are worried about the migration costs.\nRahul: I completely understand. We offer a migration cost calculator and optimization strategies to minimize overhead.\nCustomer: That sounds interesting. Can you email me some brochures?\nRahul: Absolutely! I will send them over right now.\nCustomer: Thank you, bye.\nRahul: Thank you for your time, Aarav.',
'Sales call to Aarav Sharma regarding AWS cloud migration. Customer expressed interest but raised concerns about migration costs. Brochure was requested.', 'Neutral')
ON CONFLICT DO NOTHING;
`;

async function initializeDatabase() {
  if (db.isMock()) {
    console.log('ℹ️ In-Memory Database is active. Database schema initialization skipped.');
    return;
  }

  try {
    console.log('⏳ Creating PostgreSQL schema tables...');
    await db.query(schemaSql);
    console.log('✅ Tables created/verified.');

    console.log('⏳ Seeding PostgreSQL initial records...');
    await db.query(seedSql);
    console.log('✅ Seeding complete.');
  } catch (err) {
    console.error('❌ Failed to initialize database schema:', err.message);
  }
}

// Support executing schema setup directly from CLI
if (require.main === module) {
  initializeDatabase().then(() => process.exit(0));
}

module.exports = {
  initializeDatabase
};
