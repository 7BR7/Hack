const jwt = require('jsonwebtoken');

const initSocket = (io) => {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      const secret = process.env.JWT_SECRET || 'dev_secret_change_me';
      const decoded = jwt.verify(token, secret);
      socket.user = decoded;
      return next();
    } catch {
      return next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    socket.join(`user:${socket.user.id}`);
    socket.join(`role:${socket.user.role}`);

    socket.on('disconnect', () => {
      // connection closed
    });
  });
};

module.exports = initSocket;
