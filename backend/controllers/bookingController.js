const Booking = require('../models/Booking');
const Worker = require('../models/Worker');
const Service = require('../models/Service');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

const ACTIVE_SLOT_STATUSES = ['Pending', 'Accepted', 'Confirmed', 'In Progress'];

const WORKER_ALLOWED_TRANSITIONS = {
  Pending: ['Accepted', 'Rejected'],
  Accepted: ['Confirmed', 'In Progress', 'Completed', 'Cancelled'],
  Confirmed: ['In Progress', 'Completed', 'Cancelled'],
  'In Progress': ['Completed', 'Cancelled'],
};

// POST /api/bookings (Customer creates booking)
const createBooking = asyncHandler(async (req, res) => {
  const { workerId, serviceId, serviceName, description, date, time, address, city } = req.body;

  const worker = await Worker.findById(workerId).populate('userId', 'name isBlocked');
  if (!worker || !worker.userId || worker.userId.isBlocked) {
    throw new ApiError(404, 'Selected worker is unavailable.');
  }
  if (worker.verificationStatus === 'Rejected') {
    throw new ApiError(400, 'This worker profile is currently unavailable for booking.');
  }
  if (!worker.availability?.isAvailable) {
    throw new ApiError(400, 'This worker is currently not accepting new bookings.');
  }
  if (worker.availability?.blockedDates?.includes(date)) {
    throw new ApiError(400, 'This worker is unavailable on the selected date.');
  }

  // Prevent booking own profile
  if (worker.userId._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot book your own worker profile.');
  }

  // Conflict check for exact worker + date + time slot
  const conflict = await Booking.findOne({
    workerId: worker._id,
    date,
    time,
    status: { $in: ACTIVE_SLOT_STATUSES },
  });
  if (conflict) {
    throw new ApiError(
      409,
      'This time slot is already booked for the selected worker. Please choose another date or time.'
    );
  }

  // Resolve service & trusted server-side price
  const service = await Service.findById(serviceId);
  if (!service) {
    throw new ApiError(404, 'Selected service category was not found.');
  }

  let resolvedPrice = worker.servicePrice || service.basePrice || 299;
  let resolvedName = serviceName || `${service.name} Service`;
  const customOffering = worker.servicesOffered.find(
    (s) =>
      s.serviceId?.toString() === serviceId.toString() &&
      (!serviceName || s.title.toLowerCase() === serviceName.toLowerCase())
  );
  if (customOffering) {
    resolvedPrice = customOffering.price;
    resolvedName = customOffering.title;
  }

  const booking = await Booking.create({
    customerId: req.user._id,
    workerId: worker._id,
    serviceId: service._id,
    serviceName: resolvedName,
    description: description.trim(),
    date,
    time,
    address: address.trim(),
    city: (city || worker.serviceLocation?.city || req.user.city || '').trim(),
    totalPrice: resolvedPrice,
    status: 'Pending',
    paymentStatus: 'Pay After Service',
    statusHistory: [
      {
        status: 'Pending',
        updatedBy: req.user._id,
        note: 'Booking request submitted by customer',
      },
    ],
  });

  await createNotification({
    userId: worker.userId._id,
    title: 'New Booking Request',
    message: `${req.user.name} requested ${resolvedName} on ${date} at ${time}.`,
    type: 'booking',
    link: '/worker/bookings',
  });

  const populated = await Booking.findById(booking._id)
    .populate('customerId', 'name email phone profileImage')
    .populate({ path: 'workerId', populate: { path: 'userId', select: 'name profileImage phone' } })
    .populate('serviceId', 'name icon');

  res.status(201).json({
    success: true,
    message: 'Booking request sent successfully.',
    data: populated,
  });
});

// GET /api/bookings/my (Customer or Worker or Admin bookings)
const getMyBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};

  if (req.user.role === 'customer') {
    filter.customerId = req.user._id;
  } else if (req.user.role === 'worker') {
    const worker = await Worker.findOne({ userId: req.user._id });
    if (!worker) return res.json({ success: true, data: [] });
    filter.workerId = worker._id;
  }

  if (status && status !== 'All') {
    filter.status = status;
  }

  const bookings = await Booking.find(filter)
    .populate('customerId', 'name email phone profileImage city address')
    .populate({
      path: 'workerId',
      populate: { path: 'userId', select: 'name email phone profileImage city' },
    })
    .populate('serviceId', 'name icon basePrice')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: bookings });
});

// GET /api/bookings/:id
const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('customerId', 'name email phone profileImage city address')
    .populate({
      path: 'workerId',
      populate: { path: 'userId', select: 'name email phone profileImage city' },
    })
    .populate('serviceId', 'name icon basePrice');

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const isCustomer = booking.customerId?._id?.toString() === req.user._id.toString();
  const isWorker = booking.workerId?.userId?._id?.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isCustomer && !isWorker && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to view this booking.');
  }

  res.json({ success: true, data: booking });
});

// PATCH /api/bookings/:id/status (Authorized status updates)
const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  const worker = await Worker.findById(booking.workerId).populate('userId', 'name');
  const isCustomer = booking.customerId.toString() === req.user._id.toString();
  const isWorker = worker && worker.userId._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isCustomer && !isWorker && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to modify this booking.');
  }

  if (isCustomer && !isAdmin) {
    if (status !== 'Cancelled') {
      throw new ApiError(403, 'Customers can only cancel their bookings.');
    }
    if (!['Pending', 'Accepted', 'Confirmed'].includes(booking.status)) {
      throw new ApiError(400, `Cannot cancel a booking that is already ${booking.status}.`);
    }
    booking.cancellationReason = note || 'Cancelled by customer';
  } else if (isWorker && !isAdmin) {
    const allowed = WORKER_ALLOWED_TRANSITIONS[booking.status] || [];
    if (!allowed.includes(status)) {
      throw new ApiError(
        400,
        `Cannot transition booking from "${booking.status}" to "${status}".`
      );
    }
  }

  const previousStatus = booking.status;
  booking.status = status;
  booking.statusHistory.push({
    status,
    updatedBy: req.user._id,
    note: note || `Status updated to ${status}`,
  });

  // Update worker counters when job completes
  if (status === 'Completed' && previousStatus !== 'Completed' && worker) {
    await Worker.findByIdAndUpdate(worker._id, {
      $inc: { completedJobs: 1, totalEarnings: booking.totalPrice || 0 },
    });
  }

  await booking.save();

  // Notify counterpart
  const recipientId = isCustomer ? worker?.userId?._id : booking.customerId;
  if (recipientId) {
    await createNotification({
      userId: recipientId,
      title: `Booking ${status}`,
      message: `${booking.serviceName || 'Your booking'} on ${booking.date} is now ${status}.`,
      type: 'booking',
      link: isCustomer ? '/worker/bookings' : '/customer/bookings',
    });
  }

  const populated = await Booking.findById(booking._id)
    .populate('customerId', 'name email phone profileImage')
    .populate({
      path: 'workerId',
      populate: { path: 'userId', select: 'name profileImage phone' },
    })
    .populate('serviceId', 'name icon');

  res.json({
    success: true,
    message: `Booking marked as ${status}.`,
    data: populated,
  });
});

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
};
