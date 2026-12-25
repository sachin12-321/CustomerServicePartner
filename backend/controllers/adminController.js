const User = require('../models/User');
const Worker = require('../models/Worker');
const Service = require('../models/Service');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const Complaint = require('../models/Complaint');
const Message = require('../models/Message');
const ContactMessage = require('../models/ContactMessage');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

// GET /api/admin/overview
const getOverview = asyncHandler(async (_req, res) => {
  const [
    totalCustomers,
    totalWorkers,
    pendingVerifications,
    approvedWorkers,
    totalBookings,
    completedBookings,
    openComplaints,
    totalServices,
    totalReviews,
    recentBookings,
    recentComplaints,
    bookingsByStatus,
    workersByCategory,
    revenueAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Worker.countDocuments(),
    Worker.countDocuments({ verificationStatus: 'Pending' }),
    Worker.countDocuments({ verificationStatus: 'Approved' }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'Completed' }),
    Complaint.countDocuments({ status: { $in: ['Open', 'In Review'] } }),
    Service.countDocuments(),
    Review.countDocuments(),
    Booking.find()
      .populate('customerId', 'name email')
      .populate({ path: 'workerId', populate: { path: 'userId', select: 'name' } })
      .sort({ createdAt: -1 })
      .limit(8),
    Complaint.find()
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .limit(5),
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Worker.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    Booking.aggregate([
      { $match: { status: 'Completed' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalCustomers,
        totalWorkers,
        pendingVerifications,
        approvedWorkers,
        totalBookings,
        completedBookings,
        openComplaints,
        totalServices,
        totalReviews,
        totalRevenue: revenueAgg[0]?.total || 0,
      },
      recentBookings,
      recentComplaints,
      bookingsByStatus,
      workersByCategory,
    },
  });
});

// GET /api/admin/customers
const getCustomers = asyncHandler(async (req, res) => {
  const { q } = req.query;
  const filter = { role: 'customer' };
  if (q && q.trim()) {
    const r = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: r }, { email: r }, { city: r }, { phone: r }];
  }
  const customers = await User.find(filter).select('-password').sort({ createdAt: -1 });
  res.json({ success: true, data: customers });
});

// GET /api/admin/workers
const getWorkers = asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const filter = {};
  if (status && status !== 'All') {
    filter.verificationStatus = status;
  }
  if (q && q.trim()) {
    const r = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingUsers = await User.find({
      role: 'worker',
      $or: [{ name: r }, { email: r }],
    }).select('_id');
    filter.$or = [
      { category: r },
      { 'serviceLocation.city': r },
      { userId: { $in: matchingUsers.map((u) => u._id) } },
    ];
  }

  const workers = await Worker.find(filter)
    .populate('userId', 'name email phone profileImage city isBlocked createdAt')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: workers });
});

// PATCH /api/admin/workers/:id/verify
const verifyWorker = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;
  if (!['Approved', 'Rejected', 'Pending'].includes(status)) {
    throw new ApiError(400, 'Invalid verification status.');
  }

  const worker = await Worker.findById(req.params.id).populate('userId', 'name');
  if (!worker) throw new ApiError(404, 'Worker not found.');

  worker.verificationStatus = status;
  worker.verificationNote = note.trim();
  await worker.save();

  await createNotification({
    userId: worker.userId._id,
    title: `Profile Verification ${status}`,
    message:
      status === 'Approved'
        ? 'Congratulations! Your worker profile is now verified and displays a trusted badge.'
        : note.trim() || `Your verification status was updated to ${status}.`,
    type: 'verification',
    link: '/worker/dashboard',
  });

  res.json({
    success: true,
    message: `Worker marked as ${status}.`,
    data: worker,
  });
});

// PATCH /api/admin/users/:id/block
const toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (user.role === 'admin') {
    throw new ApiError(400, 'Admin accounts cannot be blocked.');
  }
  user.isBlocked = Boolean(req.body.isBlocked);
  await user.save();

  res.json({
    success: true,
    message: user.isBlocked ? 'Account suspended.' : 'Account restored.',
    data: user,
  });
});

// DELETE /api/admin/users/:id (Remove fake/spam accounts)
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found.');
  if (user.role === 'admin') {
    throw new ApiError(400, 'Cannot delete admin accounts.');
  }

  if (user.role === 'worker') {
    const worker = await Worker.findOne({ userId: user._id });
    if (worker) {
      await Review.deleteMany({ workerId: worker._id });
      await worker.deleteOne();
    }
  }
  await Message.deleteMany({ $or: [{ senderId: user._id }, { receiverId: user._id }] });
  await user.deleteOne();

  res.json({ success: true, message: 'User account removed.' });
});

// GET /api/admin/bookings
const getAllBookings = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'All') filter.status = status;

  const bookings = await Booking.find(filter)
    .populate('customerId', 'name email phone city')
    .populate({
      path: 'workerId',
      populate: { path: 'userId', select: 'name email phone' },
    })
    .populate('serviceId', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: bookings });
});

// GET /api/admin/complaints
const getComplaints = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'All') filter.status = status;

  const complaints = await Complaint.find(filter)
    .populate('userId', 'name email role phone')
    .populate('bookingId', 'serviceName date status totalPrice')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: complaints });
});

// PATCH /api/admin/complaints/:id
const updateComplaint = asyncHandler(async (req, res) => {
  const { status, adminNotes = '' } = req.body;
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) throw new ApiError(404, 'Complaint not found.');

  if (status) complaint.status = status;
  if (adminNotes !== undefined) complaint.adminNotes = adminNotes.trim();
  await complaint.save();

  await createNotification({
    userId: complaint.userId,
    title: `Complaint Update: ${complaint.status}`,
    message: adminNotes.trim() || `Your complaint "${complaint.subject}" is now ${complaint.status}.`,
    type: 'complaint',
    link: '/customer/dashboard',
  });

  res.json({ success: true, message: 'Complaint updated.', data: complaint });
});

// GET /api/admin/reviews
const getAllReviews = asyncHandler(async (_req, res) => {
  const reviews = await Review.find()
    .populate('customerId', 'name email')
    .populate({
      path: 'workerId',
      select: 'category userId',
      populate: { path: 'userId', select: 'name email' },
    })
    .populate('bookingId', 'serviceName date')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

// GET /api/admin/reports
const getReports = asyncHandler(async (_req, res) => {
  const [monthlyBookings, categoryRevenue, topWorkers, contactMessages] = await Promise.all([
    Booking.aggregate([
      {
        $group: {
          _id: { $substr: ['$date', 0, 7] },
          bookings: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
          revenue: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, '$totalPrice', 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Booking.aggregate([
      { $match: { status: 'Completed' } },
      {
        $lookup: {
          from: 'services',
          localField: 'serviceId',
          foreignField: '_id',
          as: 'service',
        },
      },
      { $unwind: { path: '$service', preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: { $ifNull: ['$service.name', 'Other'] },
          revenue: { $sum: '$totalPrice' },
          jobs: { $sum: 1 },
        },
      },
      { $sort: { revenue: -1 } },
    ]),
    Worker.find()
      .populate('userId', 'name city')
      .sort({ completedJobs: -1, averageRating: -1 })
      .limit(10),
    ContactMessage.find().sort({ createdAt: -1 }).limit(20),
  ]);

  res.json({
    success: true,
    data: {
      monthlyBookings,
      categoryRevenue,
      topWorkers,
      contactMessages,
    },
  });
});

module.exports = {
  getOverview,
  getCustomers,
  getWorkers,
  verifyWorker,
  toggleBlockUser,
  deleteUser,
  getAllBookings,
  getComplaints,
  updateComplaint,
  getAllReviews,
  getReports,
};
