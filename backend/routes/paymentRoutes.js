const express = require('express');
const { body } = require('express-validator');
const { createPaymentOrder, verifyPayment } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect, authorize('customer'));
router.post(
  '/create-order',
  [body('bookingId').isMongoId().withMessage('Valid booking ID is required.')],
  validate,
  createPaymentOrder
);
router.post(
  '/verify',
  [body('bookingId').isMongoId().withMessage('Valid booking ID is required.')],
  validate,
  verifyPayment
);

module.exports = router;
