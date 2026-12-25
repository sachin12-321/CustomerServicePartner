const Complaint = require('../models/Complaint');
const Booking = require('../models/Booking');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

// POST /api/complaints
const createComplaint = asyncHandler(async (req, res) => {
  const { bookingId, subject, description } = req.body;

  if (bookingId) {
    const booking = await Booking.findById(bookingId);
    if (!booking) throw new ApiError(404, 'Referenced booking not found.');
  }

  const complaint = await Complaint.create({
    userId: req.user._id,
    bookingId: bookingId || null,
    subject: subject.trim(),
    description: description.trim(),
    status: 'Open',
  });

  const admins = await User.find({ role: 'admin' }).select('_id');
  await Promise.all(
    admins.map((admin) =>
      createNotification({
        userId: admin._id,
        title: 'New Complaint Filed',
        message: `${req.user.name}: ${subject.trim()}`,
        type: 'complaint',
        link: '/admin/complaints',
      })
    )
  );

  res.status(201).json({
    success: true,
    message: 'Your complaint has been submitted. Our team will review it shortly.',
    data: complaint,
  });
});

// GET /api/complaints/my
const getMyComplaints = asyncHandler(async (req, res) => {
  const complaints = await Complaint.find({ userId: req.user._id })
    .populate('bookingId', 'serviceName date status')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: complaints });
});

module.exports = { createComplaint, getMyComplaints };
