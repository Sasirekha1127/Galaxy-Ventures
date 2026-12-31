const { pool } = require('../config/db');
const { cleanText, parsePagination, toBoolInt, toPositiveInt } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const ALLOWED_ASPECT_RATIOS = new Set(['portrait', 'landscape', 'square']);

function normalizeAspectRatio(val) {
  const normalized = cleanText(val, 20).toLowerCase();
  return ALLOWED_ASPECT_RATIOS.has(normalized) ? normalized : 'landscape';
}

function mapGalleryItem(row) {
  return {
    id: row.id,
    title: row.title,
    caption: row.caption || '',
    category: row.category || 'Properties',
    imagePath: row.image_path,
    aspectRatio: row.aspect_ratio || 'landscape',
    showInHero: Boolean(row.show_in_hero),
    heroSlot: row.hero_slot === null || row.hero_slot === undefined ? null : Number(row.hero_slot),
    sortOrder: Number(row.sort_order || 0),
    isActive: Boolean(row.is_active),
    fromMediaLibrary: Boolean(row.fromMediaLibrary),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Public: Fetch active gallery items from gallery_items merged with any unlinked
 * uploads placed directly inside media_files folder='gallery'.
 */
const getPublicGallery = asyncHandler(async (req, res) => {
  const [[cmsRows], [galleryMediaRows]] = await Promise.all([
    pool.query(
      `SELECT id, title, caption, category, image_path, aspect_ratio, show_in_hero, hero_slot, sort_order, is_active, created_at, updated_at
       FROM gallery_items
       WHERE is_active = 1
       ORDER BY sort_order ASC, id DESC`,
    ),
    pool.query(
      `SELECT id, original_name, file_path, created_at
       FROM media_files
       WHERE folder = 'gallery'
       ORDER BY id DESC`,
    ),
  ]);

  const knownPaths = new Set(cmsRows.map((item) => item.image_path));
  const merged = cmsRows.map(mapGalleryItem);

  const cycleProportions = ['landscape', 'portrait', 'square'];
  let extraIdx = 0;

  for (const media of galleryMediaRows) {
    if (knownPaths.has(media.file_path)) continue;
    knownPaths.add(media.file_path);

    const readableTitle = String(media.original_name || 'Galaxy Ventures Property')
      .replace(/\.[^.]+$/, '')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());

    merged.push({
      id: `media-${media.id}`,
      title: readableTitle,
      caption: 'Uploaded via Galaxy Ventures Media Library.',
      category: 'Showcase',
      imagePath: media.file_path,
      aspectRatio: cycleProportions[extraIdx % cycleProportions.length],
      showInHero: false,
      heroSlot: null,
      sortOrder: 900 + extraIdx,
      isActive: true,
      fromMediaLibrary: true,
      createdAt: media.created_at,
      updatedAt: media.created_at,
    });
    extraIdx += 1;
  }

  const explicitHero = merged
    .filter((item) => item.showInHero)
    .sort((a, b) => (a.heroSlot ?? 999) - (b.heroSlot ?? 999) || a.sortOrder - b.sortOrder);

  const heroItems =
    explicitHero.length >= 12
      ? explicitHero.slice(0, 12)
      : [
          ...explicitHero,
          ...merged.filter((item) => !item.showInHero).slice(0, 12 - explicitHero.length),
        ];

  const categories = Array.from(
    new Set(merged.map((item) => item.category).filter(Boolean)),
  );

  return sendSuccess(res, {
    message: 'Gallery content fetched',
    data: {
      heroItems,
      items: merged,
      categories,
    },
  });
});

// Admin: List gallery items
const listAdminGallery = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 40, maxLimit: 100 });
  const category = cleanText(req.query.category, 80);
  const status = cleanText(req.query.status, 20);
  const search = cleanText(req.query.search, 120);

  const conditions = [];
  const params = [];

  if (category && category !== 'all') {
    conditions.push('category = ?');
    params.push(category);
  }
  if (status === 'active') {
    conditions.push('is_active = 1');
  } else if (status === 'inactive') {
    conditions.push('is_active = 0');
  }
  if (search) {
    conditions.push('(title LIKE ? OR caption LIKE ? OR category LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM gallery_items ${whereSql}`,
    params,
  );
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT * FROM gallery_items ${whereSql} ORDER BY sort_order ASC, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return sendSuccess(res, {
    message: 'Admin gallery items fetched',
    data: rows.map(mapGalleryItem),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

// Admin: Create gallery item
const createGalleryItem = asyncHandler(async (req, res) => {
  const title = cleanText(req.body.title, 160);
  const caption = cleanText(req.body.caption, 400);
  const category = cleanText(req.body.category, 80) || 'Managed Properties';
  const imagePath = cleanText(req.body.imagePath ?? req.body.image_path, 500);
  const aspectRatio = normalizeAspectRatio(req.body.aspectRatio ?? req.body.aspect_ratio);
  const showInHero = toBoolInt(req.body.showInHero ?? req.body.show_in_hero, 0);
  const rawHeroSlot = req.body.heroSlot ?? req.body.hero_slot;
  const heroSlot =
    showInHero && rawHeroSlot !== undefined && rawHeroSlot !== null && rawHeroSlot !== ''
      ? Math.min(12, Math.max(1, toPositiveInt(rawHeroSlot, 1)))
      : null;
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order, 0);
  const isActive = toBoolInt(req.body.isActive ?? req.body.is_active, 1);

  const [result] = await pool.query(
    `INSERT INTO gallery_items
     (title, caption, category, image_path, aspect_ratio, show_in_hero, hero_slot, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, caption, category, imagePath, aspectRatio, showInHero, heroSlot, sortOrder, isActive],
  );

  const [rows] = await pool.query('SELECT * FROM gallery_items WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Gallery item created',
    data: mapGalleryItem(rows[0]),
  });
});

// Admin: Update gallery item
const updateGalleryItem = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const [existingRows] = await pool.query('SELECT * FROM gallery_items WHERE id = ? LIMIT 1', [id]);
  const current = existingRows[0];
  if (!current) {
    return next(new AppError('Gallery item not found', 404));
  }

  const title = cleanText(req.body.title ?? current.title, 160);
  const caption = cleanText(req.body.caption ?? current.caption, 400);
  const category = cleanText(req.body.category ?? current.category, 80) || 'Managed Properties';
  const imagePath = cleanText(req.body.imagePath ?? req.body.image_path ?? current.image_path, 500);
  const aspectRatio = normalizeAspectRatio(req.body.aspectRatio ?? req.body.aspect_ratio ?? current.aspect_ratio);
  const showInHero = toBoolInt(req.body.showInHero ?? req.body.show_in_hero, current.show_in_hero);
  const rawHeroSlot = req.body.heroSlot !== undefined ? req.body.heroSlot : req.body.hero_slot;
  const heroSlot = showInHero
    ? rawHeroSlot === null || rawHeroSlot === ''
      ? current.hero_slot
      : Math.min(12, Math.max(1, toPositiveInt(rawHeroSlot ?? current.hero_slot, 1)))
    : null;
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order, current.sort_order);
  const isActive = toBoolInt(req.body.isActive ?? req.body.is_active, current.is_active);

  await pool.query(
    `UPDATE gallery_items
     SET title = ?, caption = ?, category = ?, image_path = ?, aspect_ratio = ?,
         show_in_hero = ?, hero_slot = ?, sort_order = ?, is_active = ?
     WHERE id = ?`,
    [title, caption, category, imagePath, aspectRatio, showInHero, heroSlot, sortOrder, isActive, id],
  );

  const [updatedRows] = await pool.query('SELECT * FROM gallery_items WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, {
    message: 'Gallery item updated',
    data: mapGalleryItem(updatedRows[0]),
  });
});

// Admin: Delete gallery item
const deleteGalleryItem = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const [result] = await pool.query('DELETE FROM gallery_items WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    return next(new AppError('Gallery item not found', 404));
  }
  return sendSuccess(res, {
    message: 'Gallery item deleted',
  });
});

module.exports = {
  getPublicGallery,
  listAdminGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
};
