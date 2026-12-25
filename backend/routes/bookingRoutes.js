const express = require('express');
const { body } = require('express-validator');
const {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
} = require('../controllers/bookingController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.post(
  '/',
  protect,
  authorize('customer'),
  [
    body('workerId').isMongoId().withMessage('Valid worker is required.'),
    body('serviceId').isMongoId().withMessage('Valid service is required.'),
    body('description').trim().isLength({ min: 5, max: 1000 }).withMessage('Please describe the problem (at least 5 characters).'),
    body('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be in YYYY-MM-DD format.'),
    body('time').matches(/^\d{2}:\d{2}$/).withMessage('Time must be in HH:mm format.'),
    body('address').trim().isLength({ min: 5, max: 300 }).withMessage('Service address is required.'),
  ],
  validate,
  createBooking
);

router.get('/my', protect, getMyBookings);
router.get('/:id', protect, getBookingById);
router.patch(
  '/:id/status',
  protect,
  [
    body('status')
      .isIn(['Pending', 'Accepted', 'Rejected', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'])
      .withMessage('Invalid booking status.'),
  ],
  validate,
  updateBookingStatus
);

module.exports = router;
