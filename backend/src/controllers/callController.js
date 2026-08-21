const db = require('../db');
const twilioService = require('../services/twilio');
const openaiService = require('../services/openai');
const sendgridService = require('../services/sendgrid');

/**
 * Fetch all call histories
 */
async function getAllCalls(req, res, next) {
  try {
    const queryText = `
      SELECT c.*, a.name as agent_name 
      FROM calls c
      JOIN agents a ON c.agent_id = a.id
      ORDER BY c.created_at DESC
    `;
    const result = await db.query(queryText);
    res.json({
      success: true,
      data: result.rows
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Trigger an outbound call (Simulation & Integration lifecycle handler)
 */
async function triggerOutboundCall(req, res, next) {
  try {
    const { agent_id, customer_name, phone_number, trigger_negative } = req.body;

    if (!agent_id || !customer_name || !phone_number) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: agent_id, customer_name, phone_number are required.'
      });
    }

    // 1. Fetch agent config from DB to get welcome message & prompt
    const agentResult = await db.query('SELECT * FROM agents WHERE id = $1', [agent_id]);
    if (agentResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Agent config not found.'
      });
    }
    const agent = agentResult.rows[0];

    // 2. Initiate outbound call request
    const telephonyResult = await twilioService.makeOutboundCall(phone_number, agent.welcome_message);

    // 3. Create the initial call log in "initiated" state
    const insertQuery = `
      INSERT INTO calls (agent_id, customer_name, phone_number, status, duration, transcript, summary, sentiment)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    // Status is 'initiated' for standard calls
    const initialCallResult = await db.query(insertQuery, [
      agent_id,
      customer_name,
      phone_number,
      'ringing',
      0,
      null,
      'Initiating connection...',
      'Neutral'
    ]);
    const loggedCall = initialCallResult.rows[0];

    // Return response immediately to frontend so it doesn't block (non-blocking async)
    res.json({
      success: true,
      message: telephonyResult.realCall 
        ? 'Outbound call queued on Twilio API.' 
        : 'Outbound call simulation initiated in background.',
      data: loggedCall
    });

    // 4. BACKGROUND LIFE-CYCLE PROCESSING (Mimics async webhook handling)
    // We simulate the customer answering, speaking, and hanging up over a 5-second interval
    setTimeout(async () => {
      try {
        console.log(`⏳ Background Processor: Simulating call connection/conversation for Call ID: ${loggedCall.id}`);
        
        // Update status to 'in-progress'
        await db.query('UPDATE calls SET status = $1 WHERE id = $2', ['in-progress', loggedCall.id]);

        // Wait another 3 seconds for talking simulation
        setTimeout(async () => {
          try {
            console.log(`⏳ Background Processor: Customer hung up. Initiating post-call analysis for Call ID: ${loggedCall.id}`);

            // A. Generate mock transcript
            const mockTranscript = openaiService.generateSimulatedConversation(agent, customerNameFormat(customer_name), !!trigger_negative);

            // B. Send transcript for AI summary & sentiment analysis
            const aiAnalysis = await openaiService.analyzeCallTranscript(mockTranscript, agent.name);

            // C. Complete the call and save details to database
            const randomDuration = Math.floor(Math.random() * (160 - 45 + 1)) + 45; // 45 to 160 seconds
            
            const updateQuery = `
              UPDATE calls 
              SET status = $1, duration = $2, transcript = $3, summary = $4, sentiment = $5
              WHERE id = $6
              RETURNING *
            `;
            const finalResult = await db.query(updateQuery, [
              'completed',
              randomDuration,
              mockTranscript,
              aiAnalysis.summary,
              aiAnalysis.sentiment,
              loggedCall.id
            ]);
            const finalizedCall = finalResult.rows[0];
            
            console.log(`✅ Database Updated: Call ID ${loggedCall.id} completed. Sentiment: ${aiAnalysis.sentiment}`);

            // D. Send email alert report via SendGrid
            await sendgridService.sendCallSummaryEmail(finalizedCall, agent);

          } catch (bgError) {
            console.error('❌ Error in background post-call processing:', bgError.message);
          }
        }, 3000);

      } catch (bgError) {
        console.error('❌ Error in background connection processing:', bgError.message);
      }
    }, 2000);

  } catch (err) {
    next(err);
  }
}

// Clean names for transcript mapping
function customerNameFormat(name) {
  return name.trim().split(' ').map(n => n.charAt(0).toUpperCase() + n.slice(1).toLowerCase()).join(' ');
}

/**
 * TwiML Webhook handler for Twilio outbound calls
 */
function handleTwiMLWebhook(req, res) {
  const welcomeMessage = req.query.welcome || req.body?.welcome || 'Hello! Welcome to VoxAgent AI. This is an outbound automated voice call.';
  const voice = req.query.voice || 'Polly.Aditi-Neural';

  const safeMessage = welcomeMessage.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });

  const twiml = `<?xml version="1.0" encoding="UTF-8"?>
<Response>
    <Say voice="${voice}">${safeMessage}</Say>
    <Pause length="1"/>
    <Say voice="${voice}">Thank you for experiencing VoxAgent AI Telephony. Good bye!</Say>
</Response>`;

  res.type('text/xml');
  res.status(200).send(twiml);
}

module.exports = {
  getAllCalls,
  triggerOutboundCall,
  handleTwiMLWebhook
};

