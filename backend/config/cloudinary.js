const fs = require('fs');
const path = require('path');
const cloudinary = require('cloudinary').v2;
const env = require('./env');

if (env.features.cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

const UPLOADS_DIR = path.resolve(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

/**
 * Upload an image buffer or multer file.
 * Uses Cloudinary when configured, otherwise saves safely to backend/uploads/.
 */
async function uploadImage(file, folder = 'workconnect') {
  if (!file) return null;

  if (env.features.cloudinaryEnabled) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [{ width: 800, height: 800, crop: 'limit', quality: 'auto' }],
        },
        (error, result) => {
          if (error) return reject(error);
          return resolve({
            url: result.secure_url,
            publicId: result.public_id,
            storage: 'cloudinary',
          });
        }
      );
      stream.end(file.buffer);
    });
  }

  // Development fallback: persist to local uploads directory
  const extMap = {
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
  };
  const ext = extMap[file.mimetype] || '.png';
  const filename = `${folder.replace(/[^a-z0-9_-]/gi, '')}-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
  const fullPath = path.join(UPLOADS_DIR, filename);
  await fs.promises.writeFile(fullPath, file.buffer);

  return {
    url: `/uploads/${filename}`,
    publicId: filename,
    storage: 'local-fallback',
  };
}

module.exports = { cloudinary, uploadImage, UPLOADS_DIR };
