const Worker = require('../models/Worker');
const User = require('../models/User');
const Service = require('../models/Service');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadImage } = require('../config/cloudinary');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/workers (Public search & filtering via MongoDB queries)
const searchWorkers = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    city,
    locality,
    minPrice,
    maxPrice,
    minExperience,
    minRating,
    available,
    verifiedOnly,
    sort = 'rating',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {};

  // Show approved workers by default unless caller asks otherwise
  if (verifiedOnly === 'true') {
    filter.verificationStatus = 'Approved';
  } else {
    filter.verificationStatus = { $ne: 'Rejected' };
  }

  if (category && category !== 'All') {
    filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, 'i');
  }

  if (city && city.trim()) {
    filter['serviceLocation.city'] = new RegExp(escapeRegex(city.trim()), 'i');
  }

  if (locality && locality.trim()) {
    const locRegex = new RegExp(escapeRegex(locality.trim()), 'i');
    filter.$or = [
      { 'serviceLocation.locality': locRegex },
      { 'serviceLocation.address': locRegex },
      { 'serviceLocation.serviceAreas': locRegex },
      { 'serviceLocation.city': locRegex },
    ];
  }

  if (minPrice !== undefined && minPrice !== '') {
    filter.servicePrice = { ...filter.servicePrice, $gte: Number(minPrice) };
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    filter.servicePrice = { ...filter.servicePrice, $lte: Number(maxPrice) };
  }

  if (minExperience !== undefined && minExperience !== '') {
    filter.experience = { $gte: Number(minExperience) };
  }

  if (minRating !== undefined && minRating !== '') {
    filter.averageRating = { $gte: Number(minRating) };
  }

  if (available === 'true') {
    filter['availability.isAvailable'] = true;
  }

  if (q && q.trim()) {
    const qRegex = new RegExp(escapeRegex(q.trim()), 'i');
    const matchingUsers = await User.find({ name: qRegex, role: 'worker' }).select('_id');
    const userIds = matchingUsers.map((u) => u._id);

    const searchOr = [
      { category: qRegex },
      { description: qRegex },
      { skills: qRegex },
      { 'serviceLocation.city': qRegex },
      { 'serviceLocation.locality': qRegex },
      { 'servicesOffered.title': qRegex },
    ];
    if (userIds.length) {
      searchOr.push({ userId: { $in: userIds } });
    }

    if (filter.$or) {
      filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
      delete filter.$or;
    } else {
      filter.$or = searchOr;
    }
  }

  // Exclude blocked users
  const blockedUsers = await User.find({ isBlocked: true }).select('_id');
  if (blockedUsers.length) {
    filter.userId = { $nin: blockedUsers.map((u) => u._id) };
  }

  const sortMap = {
    rating: { verificationStatus: 1, averageRating: -1, completedJobs: -1 },
    price_asc: { servicePrice: 1 },
    price_desc: { servicePrice: -1 },
    experience: { experience: -1 },
    newest: { createdAt: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.rating;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [workers, total] = await Promise.all([
    Worker.find(filter)
      .populate('userId', 'name email phone profileImage city address')
      .populate('categoryId', 'name icon slug')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    Worker.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: workers,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages: Math.ceil(total / limitNum) || 1,
    },
  });
});

// GET /api/workers/featured (Homepage featured workers)
const getFeaturedWorkers = asyncHandler(async (_req, res) => {
  const blockedUsers = await User.find({ isBlocked: true }).select('_id');
  const workers = await Worker.find({
    verificationStatus: 'Approved',
    userId: { $nin: blockedUsers.map((u) => u._id) },
  })
    .populate('userId', 'name profileImage city')
    .sort({ averageRating: -1, completedJobs: -1 })
    .limit(6);

  res.json({ success: true, data: workers });
});

// GET /api/workers/me/profile (Worker own profile)
const getMyWorkerProfile = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({ userId: req.user._id })
    .populate('userId', 'name email phone profileImage address city')
    .populate('categoryId', 'name icon slug')
    .populate('servicesOffered.serviceId', 'name icon basePrice');

  if (!worker) {
    throw new ApiError(404, 'Worker profile not found.');
  }
  res.json({ success: true, data: worker });
});

// PUT /api/workers/me/profile
const updateMyWorkerProfile = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({ userId: req.user._id });
  if (!worker) {
    throw new ApiError(404, 'Worker profile not found.');
  }

  const {
    name,
    phone,
    category,
    skills,
    experience,
    description,
    servicePrice,
    city,
    locality,
    address,
    lat,
    lng,
    serviceAreas,
  } = req.body;

  // Update User fields if provided
  const userUpdates = {};
  if (name !== undefined && name.trim()) userUpdates.name = name.trim();
  if (phone !== undefined && phone.trim()) userUpdates.phone = phone.trim();
  if (city !== undefined) userUpdates.city = city.trim();
  if (address !== undefined) userUpdates.address = address.trim();

  if (req.file) {
    const uploaded = await uploadImage(req.file, 'workers');
    if (uploaded?.url) {
      userUpdates.profileImage = uploaded.url;
    }
  }

  if (Object.keys(userUpdates).length) {
    await User.findByIdAndUpdate(req.user._id, userUpdates, { runValidators: true });
  }

  if (category !== undefined && category.trim()) {
    const matched = await Service.findOne({
      name: new RegExp(`^${escapeRegex(category.trim())}$`, 'i'),
    });
    worker.category = matched ? matched.name : category.trim();
    worker.categoryId = matched?._id || null;
  }

  if (skills !== undefined) {
    worker.skills = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : String(skills)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
  }

  if (experience !== undefined) {
    worker.experience = Math.max(0, Number(experience) || 0);
  }
  if (description !== undefined) {
    worker.description = String(description).trim();
  }
  if (servicePrice !== undefined) {
    worker.servicePrice = Math.max(0, Number(servicePrice) || 0);
  }

  if (city !== undefined) worker.serviceLocation.city = String(city).trim();
  if (locality !== undefined) worker.serviceLocation.locality = String(locality).trim();
  if (address !== undefined) worker.serviceLocation.address = String(address).trim();
  if (lat !== undefined && lat !== '' && !Number.isNaN(Number(lat))) {
    worker.serviceLocation.coordinates.lat = Number(lat);
  }
  if (lng !== undefined && lng !== '' && !Number.isNaN(Number(lng))) {
    worker.serviceLocation.coordinates.lng = Number(lng);
  }
  if (serviceAreas !== undefined) {
    worker.serviceLocation.serviceAreas = Array.isArray(serviceAreas)
      ? serviceAreas.map((a) => String(a).trim()).filter(Boolean)
      : String(serviceAreas)
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean);
  }

  await worker.save();
  const updated = await Worker.findById(worker._id).populate(
    'userId',
    'name email phone profileImage address city'
  );

  res.json({ success: true, message: 'Worker profile updated.', data: updated });
});

// PUT /api/workers/me/availability
const updateAvailability = asyncHandler(async (req, res) => {
  const { isAvailable, days, startTime, endTime, blockedDates } = req.body;
  const worker = await Worker.findOne({ userId: req.user._id });
  if (!worker) {
    throw new ApiError(404, 'Worker profile not found.');
  }

  if (isAvailable !== undefined) worker.availability.isAvailable = Boolean(isAvailable);
  if (Array.isArray(days)) worker.availability.days = days;
  if (startTime !== undefined) worker.availability.startTime = startTime;
  if (endTime !== undefined) worker.availability.endTime = endTime;
  if (Array.isArray(blockedDates)) worker.availability.blockedDates = blockedDates;

  await worker.save();
  res.json({
    success: true,
    message: 'Availability settings updated.',
    data: worker.availability,
  });
});

// PUT /api/workers/me/services
const updateWorkerServices = asyncHandler(async (req, res) => {
  const { servicesOffered } = req.body;
  const worker = await Worker.findOne({ userId: req.user._id });
  if (!worker) {
    throw new ApiError(404, 'Worker profile not found.');
  }
  if (!Array.isArray(servicesOffered)) {
    throw new ApiError(400, 'servicesOffered must be an array.');
  }

  const sanitized = [];
  for (const item of servicesOffered) {
    if (!item.serviceId || !item.title || item.price === undefined) continue;
    sanitized.push({
      serviceId: item.serviceId,
      title: String(item.title).trim(),
      price: Math.max(0, Number(item.price) || 0),
      description: String(item.description || '').trim(),
    });
  }

  worker.servicesOffered = sanitized;
  if (sanitized.length) {
    worker.servicePrice = Math.min(...sanitized.map((s) => s.price));
  }
  await worker.save();

  res.json({
    success: true,
    message: 'Offered services updated.',
    data: worker,
  });
});

// GET /api/workers/me/dashboard (Worker stats, earnings, recent bookings, reviews)
const getWorkerDashboard = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({ userId: req.user._id }).populate(
    'userId',
    'name email profileImage phone'
  );
  if (!worker) {
    throw new ApiError(404, 'Worker profile not found.');
  }

  const [bookings, reviews] = await Promise.all([
    Booking.find({ workerId: worker._id })
      .populate('customerId', 'name email phone profileImage city')
      .populate('serviceId', 'name icon')
      .sort({ createdAt: -1 }),
    Review.find({ workerId: worker._id })
      .populate('customerId', 'name profileImage')
      .sort({ createdAt: -1 })
      .limit(10),
  ]);

  const counts = {
    total: bookings.length,
    pending: bookings.filter((b) => b.status === 'Pending').length,
    active: bookings.filter((b) => ['Accepted', 'Confirmed', 'In Progress'].includes(b.status)).length,
    completed: bookings.filter((b) => b.status === 'Completed').length,
    cancelled: bookings.filter((b) => ['Cancelled', 'Rejected'].includes(b.status)).length,
  };

  const completedRevenue = bookings
    .filter((b) => b.status === 'Completed')
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const uniqueCustomersMap = new Map();
  for (const b of bookings) {
    if (!b.customerId) continue;
    const cid = b.customerId._id.toString();
    const existing = uniqueCustomersMap.get(cid);
    if (!existing) {
      uniqueCustomersMap.set(cid, {
        customer: b.customerId,
        bookingCount: 1,
        completedCount: b.status === 'Completed' ? 1 : 0,
        totalSpent: b.status === 'Completed' ? b.totalPrice : 0,
        lastBookingDate: b.date,
      });
    } else {
      existing.bookingCount += 1;
      if (b.status === 'Completed') {
        existing.completedCount += 1;
        existing.totalSpent += b.totalPrice;
      }
      if (b.date > existing.lastBookingDate) {
        existing.lastBookingDate = b.date;
      }
    }
  }

  // Monthly earnings aggregation (last 6 months)
  const monthlyMap = new Map();
  bookings
    .filter((b) => b.status === 'Completed')
    .forEach((b) => {
      const month = (b.date || '').slice(0, 7);
      if (!month) return;
      monthlyMap.set(month, (monthlyMap.get(month) || 0) + (b.totalPrice || 0));
    });
  const monthlyEarnings = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, amount]) => ({ month, amount }));

  res.json({
    success: true,
    data: {
      worker,
      stats: {
        ...counts,
        completedRevenue,
        averageRating: worker.averageRating,
        reviewCount: worker.reviewCount,
        verificationStatus: worker.verificationStatus,
      },
      recentBookings: bookings.slice(0, 6),
      reviews,
      customers: Array.from(uniqueCustomersMap.values()),
      monthlyEarnings,
    },
  });
});

// GET /api/workers/:id (Public worker details)
const getWorkerById = asyncHandler(async (req, res) => {
  const worker = await Worker.findById(req.params.id)
    .populate('userId', 'name email phone profileImage city address createdAt')
    .populate('categoryId', 'name description icon')
    .populate('servicesOffered.serviceId', 'name icon basePrice');

  if (!worker || !worker.userId) {
    throw new ApiError(404, 'Worker not found.');
  }

  const [reviews, bookedSlots] = await Promise.all([
    Review.find({ workerId: worker._id })
      .populate('customerId', 'name profileImage city')
      .sort({ createdAt: -1 }),
    Booking.find({
      workerId: worker._id,
      status: { $in: ['Pending', 'Accepted', 'Confirmed', 'In Progress'] },
    }).select('date time status -_id'),
  ]);

  res.json({
    success: true,
    data: {
      worker,
      reviews,
      bookedSlots,
    },
  });
});

module.exports = {
  searchWorkers,
  getFeaturedWorkers,
  getMyWorkerProfile,
  updateMyWorkerProfile,
  updateAvailability,
  updateWorkerServices,
  getWorkerDashboard,
  getWorkerById,
};
