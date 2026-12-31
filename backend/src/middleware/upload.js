const path = require('path');
const multer = require('multer');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const ALLOWED_FOLDERS = new Set([
  'hero',
  'home',
  'about',
  'services',
  'blogs',
  'gallery',
  'nri',
  'settings',
  'general',
]);

const ALLOWED_MIME_EXTENSIONS = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/svg+xml': ['.svg'],
};

function sanitizeFolder(rawFolder) {
  const normalized = String(rawFolder || 'general')
    .trim()
    .toLowerCase();
  return ALLOWED_FOLDERS.has(normalized) ? normalized : null;
}

function validateImageSignature(buffer, mimeType) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return false;
  }

  if (mimeType === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === 'image/png') {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimeType === 'image/webp') {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }

  if (mimeType === 'image/svg+xml') {
    const text = buffer.toString('utf8');
    const hasSvgTag = /<svg[\s>]/i.test(text);
    const hasUnsafeScript = /<script[\s>]|on[a-z]+\s*=|javascript:/i.test(text);
    return hasSvgTag && !hasUnsafeScript;
  }

  return false;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.upload.maxSizeBytes,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const mime = String(file.mimetype || '').toLowerCase();
    const ext = path.extname(file.originalname || '').toLowerCase();
    const validExts = ALLOWED_MIME_EXTENSIONS[mime];
    if (!validExts || !validExts.includes(ext)) {
      return cb(
        new AppError(
          'Unsupported file type. Allowed formats: JPEG, PNG, WebP, and SVG.',
          400,
        ),
      );
    }
    return cb(null, true);
  },
});

module.exports = {
  upload,
  sanitizeFolder,
  validateImageSignature,
  ALLOWED_FOLDERS,
};
