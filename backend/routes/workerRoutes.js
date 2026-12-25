const express = require('express');
const {
  searchWorkers,
  getFeaturedWorkers,
  getMyWorkerProfile,
  updateMyWorkerProfile,
  updateAvailability,
  updateWorkerServices,
  getWorkerDashboard,
  getWorkerById,
} = require('../controllers/workerController');
const { protect, authorize } = require('../middleware/auth');
const { uploadSingleImage } = require('../middleware/upload');

const router = express.Router();

router.get('/', searchWorkers);
router.get('/featured', getFeaturedWorkers);

// Authenticated worker endpoints (declared before /:id)
router.get('/me/profile', protect, authorize('worker'), getMyWorkerProfile);
router.put(
  '/me/profile',
  protect,
  authorize('worker'),
  uploadSingleImage.single('profileImage'),
  updateMyWorkerProfile
);
router.put('/me/availability', protect, authorize('worker'), updateAvailability);
router.put('/me/services', protect, authorize('worker'), updateWorkerServices);
router.get('/me/dashboard', protect, authorize('worker'), getWorkerDashboard);

router.get('/:id', getWorkerById);

module.exports = router;
