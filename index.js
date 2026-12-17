// Entry point for Vercel. Local runs and Cloud Run use server.js instead.
// Vercel looks for a file that requires "express" and exports the app.
const express = require('express');
const config = require('./src/config/env');
const { connectDatabase } = require('./src/config/db');
const Student = require('./src/models/student.model');
const createApp = require('./src/create-app');

// Connect on the first request and reuse the connection on later ones
let ready;
function connectOnce() {
  ready ??= connectDatabase(config.mongodbUri, config.dbName)
    .then(() => Student.init())
    .catch((error) => {
      ready = undefined; // let the next request try again
      throw error;
    });
  return ready;
}

const app = express();

// Only the API needs the database, so the web page loads even if it is down
app.use(['/api', '/health'], async (_req, res, next) => {
  try {
    await connectOnce();
    next();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    const message = config.mongodbUri ? 'Database is unavailable' : 'MONGODB_URI is not set';
    res.status(503).json({ success: false, error: { message } });
  }
});

app.use(createApp());

module.exports = app;
