/**
 * Backend entry point: connects to MongoDB, attaches Socket.IO, and starts the HTTP server.
 */
const http = require('http');
const app = require('./app');
const env = require('./config/env');
const { connectDB } = require('./config/db');
const { initSocket } = require('./socket');

const server = http.createServer(app);
const io = initSocket(server, env.clientOrigin);

async function startServer() {
  await connectDB();

  server.listen(env.port, () => {
    console.log(`Server running on port ${env.port} (${env.nodeEnv})`);
    console.log(`Health check: http://localhost:${env.port}/api/health`);
  });
}

process.on('SIGTERM', () => {
  console.log('SIGTERM received: closing HTTP server');
  server.close(() => process.exit(0));
});

if (require.main === module) {
  startServer();
}

module.exports = { app, server, io, startServer };
