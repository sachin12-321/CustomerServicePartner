const Service = require('../models/Service');
const Worker = require('../models/Worker');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/services
const listServices = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    filter.status = req.query.status;
  } else if (!req.query.includeInactive) {
    filter.status = 'Active';
  }

  const services = await Service.find(filter).sort({ name: 1 });

  // Aggregate active worker counts per category
  const counts = await Worker.aggregate([
    { $match: { verificationStatus: { $ne: 'Rejected' } } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [c._id.toLowerCase(), c.count]));

  const data = services.map((s) => ({
    ...s.toObject(),
    workerCount: countMap.get(s.name.toLowerCase()) || 0,
  }));

  res.json({ success: true, data });
});

// POST /api/services (admin)
const createService = asyncHandler(async (req, res) => {
  const { name, description, icon = 'Wrench', basePrice = 299, status = 'Active' } = req.body;
  const exists = await Service.findOne({ name: new RegExp(`^${name.trim()}$`, 'i') });
  if (exists) {
    throw new ApiError(409, 'A service category with this name already exists.');
  }
  const service = await Service.create({
    name: name.trim(),
    description: description.trim(),
    icon,
    basePrice: Number(basePrice) || 0,
    status,
  });
  res.status(201).json({ success: true, message: 'Service category created.', data: service });
});

// PUT /api/services/:id (admin)
const updateService = asyncHandler(async (req, res) => {
  const { name, description, icon, basePrice, status } = req.body;
  const service = await Service.findById(req.params.id);
  if (!service) {
    throw new ApiError(404, 'Service category not found.');
  }
  if (name !== undefined) service.name = name.trim();
  if (description !== undefined) service.description = description.trim();
  if (icon !== undefined) service.icon = icon.trim();
  if (basePrice !== undefined) service.basePrice = Number(basePrice) || 0;
  if (status !== undefined) service.status = status;
  await service.save();

  res.json({ success: true, message: 'Service category updated.', data: service });
});

// DELETE /api/services/:id (admin)
const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndDelete(req.params.id);
  if (!service) {
    throw new ApiError(404, 'Service category not found.');
  }
  res.json({ success: true, message: 'Service category deleted.' });
});

module.exports = { listServices, createService, updateService, deleteService };
