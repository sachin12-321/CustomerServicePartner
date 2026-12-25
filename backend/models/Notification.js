const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [120, 'Title is too long'],
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: [500, 'Message is too long'],
    },
    type: {
      type: String,
      enum: ['booking', 'message', 'review', 'verification', 'complaint', 'system', 'payment'],
      default: 'system',
    },
    link: {
      type: String,
      default: '',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

module.exports = mongoose.model('Notification', notificationSchema);
