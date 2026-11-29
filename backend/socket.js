/**
 * Initializes Socket.IO for live ride tracking and real-time user notifications.
 */
const { Server } = require('socket.io');

let io = null;

function getIO() {
  return io;
}

function initSocket(server, clientOrigin = '*') {
  io = new Server(server, {
    cors: {
      origin: clientOrigin === '*' ? true : clientOrigin,
      methods: ['GET', 'POST'],
    },
  });

  // Lazy require avoids circular dependency with controllers that emit via getIO().
  const { saveAndEmitLocation } = require('./controllers/rideController');

  io.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);

    socket.on('ride:join', ({ rideId } = {}) => {
      if (!rideId) return;
      socket.join(`ride:${rideId}`);
      socket.emit('ride:joined', { rideId });
    });

    socket.on('ride:leave', ({ rideId } = {}) => {
      if (!rideId) return;
      socket.leave(`ride:${rideId}`);
    });

    socket.on('user:join', ({ userId } = {}) => {
      if (!userId) return;
      socket.join(`user:${userId}`);
    });

    socket.on('driver:send_location', async ({ rideId, latitude, longitude, heading } = {}) => {
      try {
        await saveAndEmitLocation(rideId, { latitude, longitude, heading });
      } catch (err) {
        console.error('[Socket.IO] Error broadcasting driver location:', err.message);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}

module.exports = {
  initSocket,
  getIO,
};
