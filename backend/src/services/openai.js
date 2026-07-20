const config = require('../config');

// Standard way to fetch OpenAI Client
let openaiClient = null;
const isConfigured = !!config.openai.apiKey;

if (isConfigured) {
  try {
    // Standard OpenAI library load if package exists
    const { OpenAI } = require('openai');
    openaiClient = new OpenAI({ apiKey: config.openai.apiKey });
    console.log('✅ OpenAI Service initialized successfully.');
  } catch (err) {
    console.warn('⚠️ OpenAI package load failed. AI running in SIMULATED mode.', err.message);
  }
} else {
  console.log('ℹ️ OpenAI API key not configured. AI running in SIMULATED mode.');
}

/**
 * Summarize and calculate sentiment of a transcript
 * @param {string} transcript - The raw call conversation
 * @param {string} agentName - Name of the agent
 * @returns {Promise<{summary: string, sentiment: string}>}
 */
async function analyzeCallTranscript(transcript, agentName) {
  if (isConfigured && openaiClient) {
    try {
      const response = await openaiClient.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are an analytics assistant. Analyze the following telephone customer-agent call transcript. Return your response strictly as a JSON object containing two keys: "summary" (a concise 2-sentence summary) and "sentiment" (exactly one of "Positive", "Neutral", or "Negative").'
          },
          {
            role: 'user',
            content: `Agent Name: ${agentName}\n\nTranscript:\n${transcript}`
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(response.choices[0].message.content);
      return {
        summary: result.summary,
        sentiment: result.sentiment || 'Neutral'
      };
    } catch (err) {
      console.error('❌ OpenAI API Analysis failed. Falling back to rule-based parser. Error:', err.message);
      return ruleBasedAnalysis(transcript, agentName);
    }
  }

  // Fallback to rule-based mock
  return ruleBasedAnalysis(transcript, agentName);
}

/**
 * Generates a mock conversation/transcript for simulation purposes
 * @param {object} agent - The agent configuration profile
 * @param {string} customerName - The customer's name
 * @param {boolean} triggerNegativeCase - If true, simulate an angry customer
 */
function generateSimulatedConversation(agent, customerName, triggerNegativeCase = false) {
  const time = new Date().toLocaleTimeString();
  
  if (triggerNegativeCase) {
    return `${agent.name}: ${agent.welcome_message}
Customer: Actually, no, I am very upset. I received an invoice charging me twice for the same subscription!
${agent.name}: Oh, I am extremely sorry to hear that. Let me look up your billing dashboard right away. What is your email?
Customer: It is ${customerName.toLowerCase().replace(/\s+/g, '')}@test.com. This is unacceptable!
${agent.name}: I have verified the charge. I see the duplicate invoice and have initiated a refund. It will reflect in 3 days.
Customer: Fine, but please make sure this doesn't happen again. It was a waste of my time.
${agent.name}: Understood. I will escalate this to billing operations. Thank you for notifying us. Goodbye.`;
  }

  // Standard happy path
  return `${agent.name}: ${agent.welcome_message}
Customer: Hi! Yes, I wanted to follow up on the status of my account activation.
${agent.name}: Absolutely, I can help you with that. Could you please confirm your name?
Customer: Yes, my name is ${customerName}.
${agent.name}: Thank you. I see your account activation is complete. All systems are operational.
Customer: Oh that is wonderful news! Thank you for the quick check.
${agent.name}: You are very welcome! Is there anything else I can assist you with?
Customer: No, that is all. Have a great day!
${agent.name}: You too, goodbye!`;
}

/**
 * A basic keyword-based sentiment and summary compiler
 */
function ruleBasedAnalysis(transcript, agentName) {
  if (!transcript) {
    return {
      summary: 'Call ended prematurely without conversation.',
      sentiment: 'Negative'
    };
  }

  const textLower = transcript.toLowerCase();
  let sentiment = 'Neutral';

  if (textLower.includes('upset') || textLower.includes('angry') || textLower.includes('unacceptable') || textLower.includes('waste of time') || textLower.includes('error') || textLower.includes('fail')) {
    sentiment = 'Negative';
  } else if (textLower.includes('perfect') || textLower.includes('great') || textLower.includes('wonderful') || textLower.includes('thank you') || textLower.includes('happy')) {
    sentiment = 'Positive';
  }

  // Extract customer name if possible
  const lines = transcript.split('\n');
  let customerName = 'Customer';
  for (const line of lines) {
    if (line.startsWith('Customer:')) {
      const parts = line.split(':');
      const text = parts.slice(1).join(':').trim();
      if (text.toLowerCase().includes('name is ')) {
        customerName = text.substring(text.toLowerCase().indexOf('name is ') + 8).replace(/[.!?]/g, '').trim();
      }
    }
  }

  let summary = '';
  if (sentiment === 'Negative') {
    summary = `Call with ${customerName} resolved a duplicate billing charge. Customer was highly upset with the invoice error, which Agent ${agentName} escalated.`;
  } else if (sentiment === 'Positive') {
    summary = `Call with ${customerName} went smoothly. Agent ${agentName} verified account activation status, and the customer expressed satisfaction.`;
  } else {
    summary = `Conversation with ${customerName} regarding general inquiries. Agent ${agentName} addressed standard procedures and answered questions.`;
  }

  return { summary, sentiment };
}

module.exports = {
  analyzeCallTranscript,
  generateSimulatedConversation,
  isConfigured: () => isConfigured
};
