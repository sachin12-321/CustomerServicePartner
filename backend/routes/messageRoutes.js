const express = require('express');
const { body } = require('express-validator');
const {
  getConversations,
  getBookingMessages,
  sendMessage,
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.use(protect);
router.get('/conversations', getConversations);
router.get('/:bookingId', getBookingMessages);
router.post(
  '/:bookingId',
  [body('message').trim().isLength({ min: 1, max: 2000 }).withMessage('Message cannot be empty.')],
  validate,
  sendMessage
);

module.exports = router;
