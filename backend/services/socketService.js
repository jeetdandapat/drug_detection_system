// backend/services/socketService.js
const logger = require('../utils/logger');

const initSocketHandlers = (io) => {
  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('join-station', (stationId) => {
      socket.join(`station-${stationId}`);
      logger.info(`Socket ${socket.id} joined station-${stationId}`);
    });

    socket.on('join-hq', () => {
      socket.join('hq');
      logger.info(`Socket ${socket.id} joined HQ room`);
    });

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = { initSocketHandlers };
