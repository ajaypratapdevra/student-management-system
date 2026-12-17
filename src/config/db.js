const mongoose = require('mongoose');

async function connectDatabase(uri, dbName) {
  if (!uri) throw new Error('MONGODB_URI is not set');

  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB connected (database: ${dbName})`);
}

async function disconnectDatabase() {
  await mongoose.disconnect();
}

function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

module.exports = { connectDatabase, disconnectDatabase, isDatabaseConnected };
