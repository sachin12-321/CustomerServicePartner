const ContactMessage = require('../models/ContactMessage');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/contact
const submitContact = asyncHandler(async (req, res) => {
  const { name, email, phone = '', subject, message } = req.body;
  const doc = await ContactMessage.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    subject: subject.trim(),
    message: message.trim(),
  });
  res.status(201).json({
    success: true,
    message: 'Thank you for reaching out! Our team will respond shortly.',
    data: doc,
  });
});

module.exports = { submitContact };
