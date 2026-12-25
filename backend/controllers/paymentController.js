const crypto = require('crypto');
const Booking = require('../models/Booking');
const Worker = require('../models/Worker');
const { razorpay, isRazorpayEnabled } = require('../config/razorpay');
const env = require('../config/env');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { createNotification } = require('../services/notificationService');

// POST /api/payments/create-order
const createPaymentOrder = asyncHandler(async (req, res) => {
  const { bookingId } = req.body;
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new ApiError(404, 'Booking not found.');
  if (booking.customerId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to pay for this booking.');
  }
  if (booking.paymentStatus === 'Paid') {
    throw new ApiError(400, 'This booking has already been paid.');
  }

  const amountPaise = Math.round((booking.totalPrice || 0) * 100);

  if (isRazorpayEnabled && razorpay) {
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: `wc_${booking._id.toString().slice(-10)}`,
      notes: { bookingId: booking._id.toString() },
    });

    booking.paymentOrderId = order.id;
    await booking.save();

    return res.json({
      success: true,
      mode: 'razorpay',
      data: {
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: env.razorpay.keyId,
      },
    });
  }

  // Clearly documented development fallback when Razorpay keys are not set
  const devOrderId = `dev_order_${Date.now()}`;
  booking.paymentOrderId = devOrderId;
  await booking.save();

  return res.json({
    success: true,
    mode: 'dev-fallback',
    message: 'Razorpay API keys are not configured; using development simulated payment.',
    data: {
      orderId: devOrderId,
      amount: amountPaise,
      currency: 'INR',
    },
  });
});

// POST /api/payments/verify
const verifyPayment = asyncHandler(async (req, res) => {
  const { bookingId, orderId, paymentId, signature, devSimulated } = req.body;
  const booking = await Booking.findById(bookingId);
  if (!booking) throw new ApiError(404, 'Booking not found.');
  if (booking.customerId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized to verify this payment.');
  }

  if (isRazorpayEnabled && !devSimulated) {
    const expected = crypto
      .createHmac('sha256', env.razorpay.keySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    if (expected !== signature) {
      throw new ApiError(400, 'Payment signature verification failed.');
    }

    booking.paymentMethod = 'Razorpay';
    booking.paymentId = paymentId;
  } else {
    if (!env.isDev && !isRazorpayEnabled) {
      throw new ApiError(503, 'Online payments are not configured on this server.');
    }
    booking.paymentMethod = 'DevSimulation';
    booking.paymentId = `dev_pay_${Date.now()}`;
  }

  booking.paymentStatus = 'Paid';
  if (booking.status === 'Accepted') {
    booking.status = 'Confirmed';
    booking.statusHistory.push({
      status: 'Confirmed',
      updatedBy: req.user._id,
      note: 'Payment received',
    });
  }
  await booking.save();

  const worker = await Worker.findById(booking.workerId).select('userId');
  if (worker) {
    await createNotification({
      userId: worker.userId,
      title: 'Payment Received',
      message: `${req.user.name} completed payment of ₹${booking.totalPrice} for ${booking.serviceName}.`,
      type: 'payment',
      link: '/worker/earnings',
    });
  }

  res.json({
    success: true,
    message: 'Payment confirmed successfully.',
    data: booking,
  });
});

module.exports = { createPaymentOrder, verifyPayment };
