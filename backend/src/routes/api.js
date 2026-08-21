const express = require('express');
const router = express.Router();

const agentController = require('../controllers/agentController');
const callController = require('../controllers/callController');
const analyticsController = require('../controllers/analyticsController');

// API Index / Info
router.get('/', (req, res) => {
  res.json({
    message: 'Welcome to VoxAgent AI Backend API 🎙️',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      agents: 'GET /api/agents, POST /api/agents, DELETE /api/agents/:id',
      calls: 'GET /api/calls, POST /api/calls/trigger',
      analytics: 'GET /api/analytics'
    }
  });
});

// Health Check API
router.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    databaseMocked: require('../db').isMock()
  });
});

// Voice Agent Configurations Route
router.get('/agents', agentController.getAllAgents);
router.post('/agents', agentController.createAgent);
router.delete('/agents/:id', agentController.deleteAgent);

// Telephony & Call Logs Route
router.get('/calls', callController.getAllCalls);
router.post('/calls/trigger', callController.triggerOutboundCall);
router.get('/calls/twiml', callController.handleTwiMLWebhook);
router.post('/calls/twiml', callController.handleTwiMLWebhook);

// Dashboard KPI Analytics Route
router.get('/analytics', analyticsController.getKPIs);

module.exports = router;
