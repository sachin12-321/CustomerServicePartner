const mongoose = require('mongoose');

const serviceOfferingSchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    title: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, default: '', trim: true },
  },
  { _id: true }
);

const workerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    skills: {
      type: [String],
      default: [],
    },
    category: {
      type: String,
      required: [true, 'Primary service category is required'],
      trim: true,
      index: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      default: null,
      index: true,
    },
    experience: {
      type: Number,
      default: 0,
      min: [0, 'Experience cannot be negative'],
      max: [60, 'Experience looks invalid'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    servicePrice: {
      type: Number,
      required: [true, 'Starting service price is required'],
      min: [0, 'Service price cannot be negative'],
    },
    servicesOffered: {
      type: [serviceOfferingSchema],
      default: [],
    },
    serviceLocation: {
      city: { type: String, default: '', trim: true, index: true },
      locality: { type: String, default: '', trim: true, index: true },
      address: { type: String, default: '', trim: true },
      coordinates: {
        lat: { type: Number, default: null },
        lng: { type: Number, default: null },
      },
      serviceAreas: { type: [String], default: [] },
    },
    availability: {
      isAvailable: { type: Boolean, default: true, index: true },
      days: {
        type: [String],
        default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      },
      startTime: { type: String, default: '09:00' },
      endTime: { type: String, default: '18:00' },
      blockedDates: { type: [String], default: [] },
    },
    verificationStatus: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    verificationNote: {
      type: String,
      default: '',
      trim: true,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
      index: true,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    completedJobs: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalEarnings: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

workerSchema.index({
  category: 'text',
  description: 'text',
  skills: 'text',
  'serviceLocation.city': 'text',
  'serviceLocation.locality': 'text',
});

module.exports = mongoose.model('Worker', workerSchema);
