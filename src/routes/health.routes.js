const express = require('express');
const { isDatabaseConnected } = require('../config/db');

const router = express.Router();

// Note: Cloud Run reserves some paths ending in "z", so this is /health, not /healthz
router.get('/', (_req, res) => {
  const connected = isDatabaseConnected();
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'degraded',
    database: connected ? 'connected' : 'disconnected',
    uptimeSeconds: Math.round(process.uptime()),
  });
});

module.exports = router;
