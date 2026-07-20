const config = require('../config');

// Lazy load Twilio client only if credentials are provided
let twilioClient = null;
const isConfigured = !!(config.twilio.accountSid && config.twilio.authToken && config.twilio.phoneNumber);

if (isConfigured) {
  try {
    // Standard Twilio library load (will throw if twilio package is missing, but it is standard)
    const twilio = require('twilio');
    twilioClient = twilio(config.twilio.accountSid, config.twilio.authToken);
    console.log('✅ Twilio Service initialized successfully.');
  } catch (err) {
    console.warn('⚠️ Twilio package load failed or keys invalid. Telephony running in SIMULATED mode.', err.message);
  }
} else {
  console.log('ℹ️ Twilio credentials not configured. Telephony running in SIMULATED mode.');
}

/**
 * Trigger an outbound call
 * @param {string} to - Destination phone number
 * @param {string} welcomeMessage - Message for the agent to say
 * @returns {Promise<object>} Call details
 */
async function makeOutboundCall(to, welcomeMessage) {
  if (isConfigured && twilioClient) {
    try {
      // Build TwiML instruction webhook URL. In production, this points to your deployed backend
      const webhookUrl = `${process.env.APP_URL || 'https://example.com'}/api/calls/twiml?welcome=${encodeURIComponent(welcomeMessage)}`;

      const call = await twilioClient.calls.create({
        url: webhookUrl,
        to: to,
        from: config.twilio.phoneNumber,
      });

      console.log(`📞 Real Twilio Call triggered! SID: ${call.sid}`);
      return {
        sid: call.sid,
        status: 'queued',
        realCall: true
      };
    } catch (err) {
      console.error('❌ Twilio API Call failed. Falling back to simulator. Error:', err.message);
      return simulateCall(to);
    }
  }

  // Simulator fallback
  return simulateCall(to);
}

/**
 * Simulated Call generator
 */
function simulateCall(to) {
  const mockSids = ['CA' + Math.random().toString(36).substring(2, 17).toUpperCase()];
  console.log(`📞 Simulated Outbound Call triggered to: ${to} (Mock SID: ${mockSids[0]})`);
  return {
    sid: mockSids[0],
    status: 'queued',
    realCall: false
  };
}

module.exports = {
  makeOutboundCall,
  isConfigured: () => isConfigured
};
