const express = require('express');
const router = express.Router();

const agentController = require('../controllers/agentController');
const callController = require('../controllers/callController');
const analyticsController = require('../controllers/analyticsController');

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

// Dashboard KPI Analytics Route
router.get('/analytics', analyticsController.getKPIs);

module.exports = router;
