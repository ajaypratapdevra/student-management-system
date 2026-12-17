const config = require('./src/config/env');
const { connectDatabase, disconnectDatabase } = require('./src/config/db');
const Student = require('./src/models/student.model');
const createApp = require('./src/create-app');

async function start() {
  await connectDatabase(config.mongodbUri, config.dbName);

  // Wait for the unique indexes to exist before accepting requests
  await Student.init();

  const server = createApp().listen(config.port, '0.0.0.0', (error) => {
    if (error) throw error;
    console.log(`Server listening on port ${config.port}`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
}

start().catch((error) => {
  console.error('Failed to start:', error.message);
  process.exit(1);
});
