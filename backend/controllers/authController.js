const User = require('../models/User');
const Worker = require('../models/Worker');
const Service = require('../models/Service');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/jwt');
const { uploadImage } = require('../config/cloudinary');
const { createNotification } = require('../services/notificationService');

async function buildAuthResponse(user) {
  const token = signToken({ id: user._id, role: user.role });
  let workerProfile = null;
  if (user.role === 'worker') {
    workerProfile = await Worker.findOne({ userId: user._id });
  }
  return {
    token,
    user: {
      id: user._id,
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profileImage: user.profileImage,
      address: user.address,
      city: user.city,
      createdAt: user.createdAt,
    },
    workerProfile,
  };
}

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    password,
    role = 'customer',
    address = '',
    city = '',
    // Worker-specific optional registration fields
    category,
    skills,
    experience,
    description,
    servicePrice,
    locality,
  } = req.body;

  // Prevent self-registration as admin
  const safeRole = role === 'worker' ? 'worker' : 'customer';

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    phone,
    password,
    role: safeRole,
    address,
    city,
  });

  if (safeRole === 'worker') {
    const resolvedCategory = (category || 'Electrician').trim();
    const matchedService = await Service.findOne({
      name: new RegExp(`^${resolvedCategory.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
    });

    const skillsArray = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : String(skills || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

    const parsedPrice = Number(servicePrice) > 0 ? Number(servicePrice) : matchedService?.basePrice || 299;

    await Worker.create({
      userId: user._id,
      category: matchedService ? matchedService.name : resolvedCategory,
      categoryId: matchedService?._id || null,
      skills: skillsArray.length ? skillsArray : [resolvedCategory],
      experience: Math.max(0, Number(experience) || 0),
      description: description || `Professional ${resolvedCategory.toLowerCase()} service provider.`,
      servicePrice: parsedPrice,
      servicesOffered: matchedService
        ? [
            {
              serviceId: matchedService._id,
              title: `${matchedService.name} Standard Service`,
              price: parsedPrice,
              description: matchedService.description,
            },
          ]
        : [],
      serviceLocation: {
        city: city || '',
        locality: locality || '',
        address: address || '',
        serviceAreas: [locality, city].filter(Boolean),
      },
      verificationStatus: 'Pending',
    });

    // Notify all admins of new worker verification request
    const admins = await User.find({ role: 'admin' }).select('_id');
    await Promise.all(
      admins.map((admin) =>
        createNotification({
          userId: admin._id,
          title: 'New Worker Registration',
          message: `${user.name} registered as a ${resolvedCategory} and is awaiting verification.`,
          type: 'verification',
          link: '/admin/verify-workers',
        })
      )
    );
  }

  await createNotification({
    userId: user._id,
    title: 'Welcome to WorkConnect!',
    message:
      safeRole === 'worker'
        ? 'Your worker account is live! Complete your profile while our admin reviews your verification.'
        : 'Start discovering verified local professionals near you.',
    type: 'system',
    link: safeRole === 'worker' ? '/worker/profile' : '/find-workers',
  });

  const data = await buildAuthResponse(user);
  res.status(201).json({ success: true, message: 'Registration successful.', data });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (user.isBlocked) {
    throw new ApiError(403, 'Your account has been suspended. Contact support.');
  }
  const match = await user.comparePassword(password);
  if (!match) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const data = await buildAuthResponse(user);
  res.json({ success: true, message: 'Login successful.', data });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  let workerProfile = null;
  if (req.user.role === 'worker') {
    workerProfile = await Worker.findOne({ userId: req.user._id });
  }
  res.json({
    success: true,
    data: {
      user: {
        id: req.user._id,
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        profileImage: req.user.profileImage,
        address: req.user.address,
        city: req.user.city,
        createdAt: req.user.createdAt,
      },
      workerProfile,
    },
  });
});

// PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address, city } = req.body;
  const updates = {};
  if (name !== undefined) updates.name = name.trim();
  if (phone !== undefined) updates.phone = phone.trim();
  if (address !== undefined) updates.address = address.trim();
  if (city !== undefined) updates.city = city.trim();

  if (req.file) {
    const uploaded = await uploadImage(req.file, 'profiles');
    if (uploaded?.url) {
      updates.profileImage = uploaded.url;
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  }).select('-password');

  res.json({
    success: true,
    message: 'Profile updated successfully.',
    data: {
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profileImage: user.profileImage,
        address: user.address,
        city: user.city,
        createdAt: user.createdAt,
      },
    },
  });
});

// PUT /api/auth/password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  const match = await user.comparePassword(currentPassword);
  if (!match) {
    throw new ApiError(400, 'Current password is incorrect.');
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated successfully.' });
});

module.exports = { register, login, getMe, updateProfile, changePassword };
