require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const app = require('./app');
const initSocket = require('./sockets/socketHandler');
const { startExpirationScheduler } = require('./services/bookingExpirationService');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  app.set('io', io);
  initSocket(io);
  startExpirationScheduler(io);

  server.listen(PORT, () => {
    console.log(`CampusIQ server running on http://localhost:${PORT}`);
  });
};

startServer();
