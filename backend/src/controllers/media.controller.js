const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const env = require('../config/env');
const { pool } = require('../config/db');
const { sanitizeFolder, validateImageSignature } = require('../middleware/upload');
const { findMediaReferences } = require('../utils/mediaReferences');
const { cleanText, parsePagination } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

function resolveSafeUploadPath(relativeFilePath) {
  const stripped = String(relativeFilePath || '')
    .replace(/^\/+/, '')
    .replace(/^uploads\/+/i, '');
  const resolved = path.resolve(env.upload.rootDir, stripped);
  const rootWithSep = env.upload.rootDir.endsWith(path.sep)
    ? env.upload.rootDir
    : `${env.upload.rootDir}${path.sep}`;

  if (resolved !== env.upload.rootDir && !resolved.startsWith(rootWithSep)) {
    throw new AppError('Unsafe file path detected', 400);
  }
  return resolved;
}

function buildSafeFilename(originalName) {
  const ext = path.extname(originalName || '').toLowerCase();
  const base = path
    .basename(originalName || 'image', ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'image';
  const rand = crypto.randomBytes(4).toString('hex');
  return `${Date.now()}-${rand}-${base}${ext}`;
}

const listMedia = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 30, maxLimit: 100 });
  const folderRaw = cleanText(req.query.folder, 80).toLowerCase();
  const search = cleanText(req.query.search, 120);

  const conditions = [];
  const params = [];

  if (folderRaw && folderRaw !== 'all') {
    conditions.push('folder = ?');
    params.push(folderRaw);
  }

  if (search) {
    conditions.push('(original_name LIKE ? OR file_name LIKE ? OR file_path LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM media_files ${whereSql}`,
    params,
  );
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT id, file_hash, original_name, file_name, file_path, mime_type, file_size, folder, uploaded_by, created_at
     FROM media_files ${whereSql}
     ORDER BY id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return sendSuccess(res, {
    message: 'Media files fetched',
    data: rows,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

const uploadMedia = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('Image file is required in field "file"', 400));
  }

  const folder = sanitizeFolder(req.body.folder || req.query.folder || 'general');
  if (!folder) {
    return next(
      new AppError(
        'Invalid folder. Allowed folders: hero, home, about, services, blogs, gallery, nri, settings, general',
        400,
      ),
    );
  }

  const { buffer, mimetype, originalname, size } = req.file;
  const mime = String(mimetype || '').toLowerCase();

  if (!validateImageSignature(buffer, mime)) {
    return next(new AppError('Uploaded file content failed image signature validation', 400));
  }

  const fileHash = crypto.createHash('sha256').update(buffer).digest('hex');

  const [existingRows] = await pool.query(
    'SELECT id, file_hash, original_name, file_name, file_path, mime_type, file_size, folder, uploaded_by, created_at FROM media_files WHERE file_hash = ? LIMIT 1',
    [fileHash],
  );

  if (existingRows.length > 0) {
    const existing = existingRows[0];
    const absExisting = resolveSafeUploadPath(existing.file_path);
    if (fs.existsSync(absExisting)) {
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Duplicate image detected; reusing existing uploaded file',
        data: {
          ...existing,
          deduplicated: true,
        },
      });
    }
  }

  const fileName = buildSafeFilename(originalname);
  const targetDir = path.join(env.upload.rootDir, folder);
  fs.mkdirSync(targetDir, { recursive: true });

  const absTarget = resolveSafeUploadPath(`${folder}/${fileName}`);
  fs.writeFileSync(absTarget, buffer);

  const relativePath = `/uploads/${folder}/${fileName}`;
  const cleanOriginal = cleanText(path.basename(originalname || fileName), 255);

  const [insertRes] = await pool.query(
    `INSERT INTO media_files (file_hash, original_name, file_name, file_path, mime_type, file_size, folder, uploaded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [fileHash, cleanOriginal, fileName, relativePath, mime, size, folder, req.admin?.id || null],
  );

  const [createdRows] = await pool.query(
    'SELECT id, file_hash, original_name, file_name, file_path, mime_type, file_size, folder, uploaded_by, created_at FROM media_files WHERE id = ? LIMIT 1',
    [insertRes.insertId],
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Image uploaded successfully',
    data: {
      ...createdRows[0],
      deduplicated: false,
    },
  });
});

const deleteMedia = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(new AppError('Invalid media ID', 400));
  }

  const [rows] = await pool.query(
    'SELECT id, file_path FROM media_files WHERE id = ? LIMIT 1',
    [id],
  );
  if (rows.length === 0) {
    return next(new AppError('Media file not found', 404));
  }

  const media = rows[0];
  const references = await findMediaReferences(media.file_path);
  if (references.length > 0) {
    return next(
      new AppError('Cannot delete image while it is referenced by active website content', 409, references),
    );
  }

  const absPath = resolveSafeUploadPath(media.file_path);
  await pool.query('DELETE FROM media_files WHERE id = ?', [id]);

  if (fs.existsSync(absPath)) {
    fs.unlinkSync(absPath);
  }

  return sendSuccess(res, {
    message: 'Media file deleted successfully',
    data: { id, file_path: media.file_path },
  });
});

module.exports = {
  listMedia,
  uploadMedia,
  deleteMedia,
};
