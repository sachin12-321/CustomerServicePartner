const express = require('express');
const { body } = require('express-validator');
const {
  createReview,
  getWorkerReviews,
  getMyReviews,
  getTestimonials,
  deleteReview,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/testimonials', getTestimonials);
router.get('/worker/:workerId', getWorkerReviews);
router.get('/my', protect, getMyReviews);

router.post(
  '/',
  protect,
  authorize('customer'),
  [
    body('bookingId').isMongoId().withMessage('Valid booking is required.'),
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5.'),
    body('comment').trim().isLength({ min: 5, max: 1000 }).withMessage('Please share a brief comment (5+ characters).'),
  ],
  validate,
  createReview
);

router.delete('/:id', protect, deleteReview);

module.exports = router;
