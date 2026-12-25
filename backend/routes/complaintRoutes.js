const express = require('express');
const { body } = require('express-validator');
const { createComplaint, getMyComplaints } = require('../controllers/complaintController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);
router.get('/my', getMyComplaints);
router.post(
  '/',
  [
    body('subject').trim().isLength({ min: 3, max: 150 }).withMessage('Subject is required.'),
    body('description').trim().isLength({ min: 10, max: 2000 }).withMessage('Please provide details (10+ characters).'),
  ],
  validate,
  createComplaint
);

module.exports = router;
