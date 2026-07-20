const app = require('./app');
const config = require('./config');
const { initializeDatabase } = require('./db/schema');

async function startServer() {
  console.log('🚀 Starting VoxAgent AI Backend Server...');

  // Initialize DB tables and seeds if database is connected
  await initializeDatabase();

  app.listen(config.port, () => {
    console.log(`📡 Server running in [${config.nodeEnv}] mode on port ${config.port}`);
    console.log(`🔗 API endpoint: http://localhost:${config.port}/api`);
  });
}

startServer().catch((err) => {
  console.error('❌ Server startup failure:', err);
  process.exit(1);
});
