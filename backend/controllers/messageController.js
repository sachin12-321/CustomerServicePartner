const Message = require('../models/Message');
const Booking = require('../models/Booking');
const Worker = require('../models/Worker');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { getSocketIO, createNotification } = require('../services/notificationService');

async function verifyParticipant(bookingId, user) {
  const booking = await Booking.findById(bookingId)
    .populate('customerId', 'name profileImage role city')
    .populate({
      path: 'workerId',
      populate: { path: 'userId', select: 'name profileImage role city' },
    });
  if (!booking) {
    throw new ApiError(404, 'Booking conversation not found.');
  }

  const isCustomer = booking.customerId?._id?.toString() === user._id.toString();
  const isWorker = booking.workerId?.userId?._id?.toString() === user._id.toString();
  const isAdmin = user.role === 'admin';

  if (!isCustomer && !isWorker && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to access this conversation.');
  }

  const receiverId = isCustomer
    ? booking.workerId?.userId?._id
    : booking.customerId?._id;

  return { booking, receiverId, isCustomer, isWorker };
}

// GET /api/messages/conversations
const getConversations = asyncHandler(async (req, res) => {
  const bookingFilter = {};
  if (req.user.role === 'customer') {
    bookingFilter.customerId = req.user._id;
  } else if (req.user.role === 'worker') {
    const worker = await Worker.findOne({ userId: req.user._id });
    if (!worker) return res.json({ success: true, data: [] });
    bookingFilter.workerId = worker._id;
  }

  const bookings = await Booking.find(bookingFilter)
    .populate('customerId', 'name profileImage role city')
    .populate({
      path: 'workerId',
      populate: { path: 'userId', select: 'name profileImage role city' },
    })
    .populate('serviceId', 'name')
    .sort({ createdAt: -1 });

  const conversations = await Promise.all(
    bookings.map(async (b) => {
      const [lastMessage, unreadCount] = await Promise.all([
        Message.findOne({ bookingId: b._id }).sort({ createdAt: -1 }),
        Message.countDocuments({
          bookingId: b._id,
          receiverId: req.user._id,
          readStatus: false,
        }),
      ]);

      const counterpart =
        req.user.role === 'customer'
          ? b.workerId?.userId
          : req.user.role === 'worker'
          ? b.customerId
          : b.customerId;

      return {
        bookingId: b._id,
        serviceName: b.serviceName || b.serviceId?.name || 'Service Booking',
        date: b.date,
        time: b.time,
        status: b.status,
        counterpart,
        lastMessage,
        unreadCount,
        updatedAt: lastMessage?.createdAt || b.createdAt,
      };
    })
  );

  conversations.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  res.json({ success: true, data: conversations });
});

// GET /api/messages/:bookingId
const getBookingMessages = asyncHandler(async (req, res) => {
  const { bookingId } = req.params;
  await verifyParticipant(bookingId, req.user);

  const messages = await Message.find({ bookingId })
    .populate('senderId', 'name profileImage role')
    .populate('receiverId', 'name profileImage role')
    .sort({ createdAt: 1 });

  // Mark incoming messages as read
  await Message.updateMany(
    { bookingId, receiverId: req.user._id, readStatus: false },
    { $set: { readStatus: true } }
  );

  res.json({ success: true, data: messages });
});

// POST /api/messages/:bookingId
const sendMessage = asyncHandler(async (req, res) => {
  const { bookingId } = req.params;
  const text = (req.body.message || '').trim();
  if (!text) {
    throw new ApiError(400, 'Message cannot be empty.');
  }

  const { receiverId } = await verifyParticipant(bookingId, req.user);
  if (!receiverId) {
    throw new ApiError(400, 'Unable to determine message recipient.');
  }

  const msg = await Message.create({
    senderId: req.user._id,
    receiverId,
    bookingId,
    message: text,
    readStatus: false,
  });

  const populated = await msg.populate([
    { path: 'senderId', select: 'name profileImage role' },
    { path: 'receiverId', select: 'name profileImage role' },
  ]);

  const io = getSocketIO();
  if (io) {
    io.to(`booking:${bookingId}`).emit('message:new', populated);
    io.to(`user:${receiverId.toString()}`).emit('message:new', populated);
  }

  await createNotification({
    userId: receiverId,
    title: `New message from ${req.user.name}`,
    message: text.length > 80 ? `${text.slice(0, 77)}...` : text,
    type: 'message',
    link: `/messages?bookingId=${bookingId}`,
  });

  res.status(201).json({ success: true, data: populated });
});

module.exports = { getConversations, getBookingMessages, sendMessage };
