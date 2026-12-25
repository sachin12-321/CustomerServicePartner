const { Server } = require('socket.io');
const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');
const Booking = require('../models/Booking');
const Worker = require('../models/Worker');
const Message = require('../models/Message');
const { setSocketIO, createNotification } = require('./notificationService');
const env = require('../config/env');

const onlineUsers = new Map(); // userId -> Set(socketId)

function initSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl.split(',').map((s) => s.trim()),
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  setSocketIO(io);

  // Authenticate every socket connection via JWT
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        (socket.handshake.headers.authorization || '').replace('Bearer ', '').trim();
      if (!token) {
        return next(new Error('Authentication required'));
      }
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.id).select('-password');
      if (!user || user.isBlocked) {
        return next(new Error('Unauthorized user'));
      }
      socket.user = user;
      return next();
    } catch {
      return next(new Error('Invalid or expired token'));
    }
  });

  async function canAccessBooking(bookingId, user) {
    const booking = await Booking.findById(bookingId);
    if (!booking) return null;
    if (user.role === 'admin') return { booking, receiverId: null };
    if (booking.customerId.toString() === user._id.toString()) {
      const worker = await Worker.findById(booking.workerId).select('userId');
      return { booking, receiverId: worker ? worker.userId : null };
    }
    const worker = await Worker.findOne({ userId: user._id }).select('_id');
    if (worker && booking.workerId.toString() === worker._id.toString()) {
      return { booking, receiverId: booking.customerId };
    }
    return null;
  }

  io.on('connection', (socket) => {
    const uid = socket.user._id.toString();
    socket.join(`user:${uid}`);

    if (!onlineUsers.has(uid)) {
      onlineUsers.set(uid, new Set());
    }
    onlineUsers.get(uid).add(socket.id);
    io.emit('presence:update', { userId: uid, online: true });

    socket.on('booking:join', async (bookingId, ack) => {
      try {
        const access = await canAccessBooking(bookingId, socket.user);
        if (!access) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Unauthorized conversation' });
          return;
        }
        socket.join(`booking:${bookingId}`);
        if (typeof ack === 'function') ack({ ok: true });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err.message });
      }
    });

    socket.on('booking:leave', (bookingId) => {
      if (bookingId) socket.leave(`booking:${bookingId}`);
    });

    socket.on('message:send', async ({ bookingId, message }, ack) => {
      try {
        const trimmed = (message || '').trim();
        if (!bookingId || !trimmed) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Message text is required.' });
          return;
        }
        const access = await canAccessBooking(bookingId, socket.user);
        if (!access || !access.receiverId) {
          if (typeof ack === 'function') ack({ ok: false, error: 'Not authorized to message on this booking.' });
          return;
        }

        const msg = await Message.create({
          senderId: socket.user._id,
          receiverId: access.receiverId,
          bookingId,
          message: trimmed,
          readStatus: false,
        });

        const populated = await msg.populate([
          { path: 'senderId', select: 'name profileImage role' },
          { path: 'receiverId', select: 'name profileImage role' },
        ]);

        io.to(`booking:${bookingId}`).emit('message:new', populated);
        io.to(`user:${access.receiverId.toString()}`).emit('message:new', populated);

        await createNotification({
          userId: access.receiverId,
          title: `New message from ${socket.user.name}`,
          message: trimmed.length > 80 ? `${trimmed.slice(0, 77)}...` : trimmed,
          type: 'message',
          link: `/messages?bookingId=${bookingId}`,
        });

        if (typeof ack === 'function') ack({ ok: true, data: populated });
      } catch (err) {
        if (typeof ack === 'function') ack({ ok: false, error: err.message });
      }
    });

    socket.on('message:read', async ({ bookingId }) => {
      try {
        const access = await canAccessBooking(bookingId, socket.user);
        if (!access) return;
        await Message.updateMany(
          { bookingId, receiverId: socket.user._id, readStatus: false },
          { $set: { readStatus: true } }
        );
        io.to(`booking:${bookingId}`).emit('message:read', {
          bookingId,
          readerId: uid,
        });
      } catch {
        // Ignore non-critical read receipt error
      }
    });

    socket.on('typing', async ({ bookingId, isTyping }) => {
      const access = await canAccessBooking(bookingId, socket.user);
      if (!access) return;
      socket.to(`booking:${bookingId}`).emit('typing', {
        bookingId,
        userId: uid,
        isTyping: Boolean(isTyping),
      });
    });

    socket.on('disconnect', () => {
      const sockets = onlineUsers.get(uid);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          onlineUsers.delete(uid);
          io.emit('presence:update', { userId: uid, online: false });
        }
      }
    });
  });

  return io;
}

module.exports = { initSocketServer, onlineUsers };
