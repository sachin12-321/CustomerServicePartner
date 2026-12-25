const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    note: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    workerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      required: true,
      index: true,
    },
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
      index: true,
    },
    serviceName: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Problem description is required'],
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    date: {
      type: String, // YYYY-MM-DD for exact slot conflict checks
      required: [true, 'Preferred date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
      index: true,
    },
    time: {
      type: String, // HH:mm
      required: [true, 'Preferred time is required'],
      match: [/^\d{2}:\d{2}$/, 'Time must be in HH:mm format'],
      index: true,
    },
    address: {
      type: String,
      required: [true, 'Service address is required'],
      trim: true,
      maxlength: [300, 'Address cannot exceed 300 characters'],
    },
    city: {
      type: String,
      default: '',
      trim: true,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: [
        'Pending',
        'Accepted',
        'Rejected',
        'Confirmed',
        'In Progress',
        'Completed',
        'Cancelled',
      ],
      default: 'Pending',
      index: true,
    },
    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Paid', 'Refunded', 'Pay After Service'],
      default: 'Pay After Service',
    },
    paymentMethod: {
      type: String,
      enum: ['Cash', 'Razorpay', 'DevSimulation'],
      default: 'Cash',
    },
    paymentOrderId: { type: String, default: '' },
    paymentId: { type: String, default: '' },
    cancellationReason: { type: String, default: '', trim: true },
    hasReview: { type: Boolean, default: false },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

bookingSchema.index({ workerId: 1, date: 1, time: 1, status: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
