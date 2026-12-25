const express = require('express');
const { body } = require('express-validator');
const {
  listServices,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

router.get('/', listServices);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Service name is required.'),
    body('description').trim().isLength({ min: 5, max: 500 }).withMessage('Description is required.'),
  ],
  validate,
  createService
);

router.put('/:id', protect, authorize('admin'), updateService);
router.delete('/:id', protect, authorize('admin'), deleteService);

module.exports = router;
