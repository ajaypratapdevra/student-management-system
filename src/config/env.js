// All configuration comes from environment variables. No secrets in code.
const { MONGODB_URI, DB_NAME, PORT, NODE_ENV } = process.env;

if (!MONGODB_URI) {
  console.error('Missing required environment variable: MONGODB_URI');
  process.exit(1);
}

module.exports = Object.freeze({
  mongodbUri: MONGODB_URI,
  dbName: DB_NAME || 'student_management',
  port: Number(PORT) || 8080,
  nodeEnv: NODE_ENV || 'development',
});
