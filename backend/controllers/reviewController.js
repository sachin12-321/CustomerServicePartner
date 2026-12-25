const Review = require('../models/Review');
const Booking = require('../models/Booking');
const Worker = require('../models/Worker');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { recalculateWorkerRating } = require('../services/ratingService');
const { createNotification } = require('../services/notificationService');

// POST /api/reviews (Customer reviews a completed booking)
const createReview = asyncHandler(async (req, res) => {
  const { bookingId, rating, comment } = req.body;

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }
  if (booking.customerId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only review your own bookings.');
  }
  if (booking.status !== 'Completed') {
    throw new ApiError(400, 'You can only review a completed booking.');
  }

  const existing = await Review.findOne({ bookingId });
  if (existing) {
    throw new ApiError(409, 'You have already submitted a review for this booking.');
  }

  const review = await Review.create({
    customerId: req.user._id,
    workerId: booking.workerId,
    bookingId: booking._id,
    rating: Number(rating),
    comment: comment.trim(),
  });

  booking.hasReview = true;
  await booking.save();

  const stats = await recalculateWorkerRating(booking.workerId);
  const worker = await Worker.findById(booking.workerId).select('userId');
  if (worker) {
    await createNotification({
      userId: worker.userId,
      title: `New ${rating}-Star Review`,
      message: `${req.user.name} left a review: "${comment.trim().slice(0, 70)}"`,
      type: 'review',
      link: '/worker/dashboard',
    });
  }

  const populated = await review.populate('customerId', 'name profileImage city');
  res.status(201).json({
    success: true,
    message: 'Thank you for your review!',
    data: populated,
    workerRating: stats,
  });
});

// GET /api/reviews/worker/:workerId
const getWorkerReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ workerId: req.params.workerId })
    .populate('customerId', 'name profileImage city')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: reviews });
});

// GET /api/reviews/my (Customer's submitted reviews or Worker's received reviews)
const getMyReviews = asyncHandler(async (req, res) => {
  let filter = {};
  if (req.user.role === 'worker') {
    const worker = await Worker.findOne({ userId: req.user._id });
    if (!worker) return res.json({ success: true, data: [] });
    filter = { workerId: worker._id };
  } else if (req.user.role === 'customer') {
    filter = { customerId: req.user._id };
  }

  const reviews = await Review.find(filter)
    .populate('customerId', 'name profileImage city')
    .populate({
      path: 'workerId',
      populate: { path: 'userId', select: 'name profileImage' },
    })
    .populate('bookingId', 'serviceName date')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: reviews });
});

// GET /api/reviews/testimonials (Homepage top testimonials)
const getTestimonials = asyncHandler(async (_req, res) => {
  const reviews = await Review.find({ rating: { $gte: 4 } })
    .populate('customerId', 'name profileImage city')
    .populate({
      path: 'workerId',
      select: 'category userId',
      populate: { path: 'userId', select: 'name' },
    })
    .sort({ rating: -1, createdAt: -1 })
    .limit(6);

  res.json({ success: true, data: reviews });
});

// DELETE /api/reviews/:id (Admin or owner)
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    throw new ApiError(404, 'Review not found.');
  }
  const isOwner = review.customerId.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to delete this review.');
  }

  await review.deleteOne();
  await Booking.findByIdAndUpdate(review.bookingId, { hasReview: false });
  await recalculateWorkerRating(review.workerId);

  res.json({ success: true, message: 'Review deleted.' });
});

module.exports = {
  createReview,
  getWorkerReviews,
  getMyReviews,
  getTestimonials,
  deleteReview,
};
