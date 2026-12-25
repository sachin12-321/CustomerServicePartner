const Notification = require('../models/Notification');

let ioInstance = null;

function setSocketIO(io) {
  ioInstance = io;
}

function getSocketIO() {
  return ioInstance;
}

async function createNotification({ userId, title, message, type = 'system', link = '' }) {
  if (!userId) return null;
  const notification = await Notification.create({
    userId,
    title,
    message,
    type,
    link,
  });

  if (ioInstance) {
    ioInstance.to(`user:${userId.toString()}`).emit('notification:new', notification);
  }

  return notification;
}

module.exports = { setSocketIO, getSocketIO, createNotification };
