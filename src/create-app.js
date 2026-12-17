const path = require('node:path');
const express = require('express');
const helmet = require('helmet');

const studentRoutes = require('./routes/student.routes');
const healthRoutes = require('./routes/health.routes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function createApp() {
  const app = express();

  app.use(
    helmet({
      // Lets the UI load over plain http on localhost; Cloud Run is HTTPS anyway
      contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } },
    })
  );
  app.use(express.json({ limit: '10kb' }));

  // One log line per request; Cloud Run collects stdout automatically
  app.use((req, res, next) => {
    const started = Date.now();
    res.on('finish', () => {
      console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`);
    });
    next();
  });

  app.use('/health', healthRoutes);
  app.use('/api/students', studentRoutes);
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createApp;
