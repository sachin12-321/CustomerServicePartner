const express = require('express');
const {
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
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/overview', getOverview);
router.get('/customers', getCustomers);
router.get('/workers', getWorkers);
router.patch('/workers/:id/verify', verifyWorker);
router.patch('/users/:id/block', toggleBlockUser);
router.delete('/users/:id', deleteUser);
router.get('/bookings', getAllBookings);
router.get('/complaints', getComplaints);
router.patch('/complaints/:id', updateComplaint);
router.get('/reviews', getAllReviews);
router.get('/reports', getReports);

module.exports = router;
