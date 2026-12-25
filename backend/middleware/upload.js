const multer = require('multer');
const ApiError = require('../utils/apiError');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(
      new ApiError(400, 'Invalid file type. Only JPG, PNG, and WEBP images are allowed.'),
      false
    );
  }
  return cb(null, true);
};

const uploadSingleImage = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

module.exports = { uploadSingleImage, ALLOWED_MIME_TYPES, MAX_FILE_SIZE_BYTES };
