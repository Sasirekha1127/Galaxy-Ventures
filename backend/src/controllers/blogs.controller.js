const { pool } = require('../config/db');
const { mapBlog } = require('../utils/contentMappers');
const { cleanSlug, cleanText, parsePagination, toBoolInt, toPositiveInt } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const listBlogCategories = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT bc.*, COUNT(b.id) AS post_count
     FROM blog_categories bc
     LEFT JOIN blogs b ON b.category_id = bc.id
     GROUP BY bc.id
     ORDER BY bc.sort_order ASC, bc.id ASC`,
  );
  return sendSuccess(res, { message: 'Blog categories fetched', data: rows });
});

const createBlogCategory = asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name, 120);
  const slug = cleanSlug(req.body.slug || name);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order, 0);
  const isActive = toBoolInt(req.body.isActive ?? req.body.is_active, 1);

  const [result] = await pool.query(
    'INSERT INTO blog_categories (name, slug, sort_order, is_active) VALUES (?, ?, ?, ?)',
    [name, slug, sortOrder, isActive],
  );
  const [rows] = await pool.query('SELECT * FROM blog_categories WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Blog category created', data: rows[0] });
});

const updateBlogCategory = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM blog_categories WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Blog category not found', 404));
  const cur = existing[0];

  const name = cleanText(req.body.name ?? cur.name, 120);
  const slug = cleanSlug(req.body.slug ?? cur.slug) || cur.slug;
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order ?? cur.sort_order, cur.sort_order);
  const isActive = toBoolInt(req.body.isActive ?? req.body.is_active, cur.is_active);

  await pool.query(
    'UPDATE blog_categories SET name = ?, slug = ?, sort_order = ?, is_active = ? WHERE id = ?',
    [name, slug, sortOrder, isActive, id],
  );
  const [rows] = await pool.query('SELECT * FROM blog_categories WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Blog category updated', data: rows[0] });
});

const deleteBlogCategory = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM blog_categories WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Blog category not found', 404));
  return sendSuccess(res, { message: 'Blog category deleted', data: { id } });
});

const listAdminBlogs = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const categoryId = req.query.categoryId ? Number(req.query.categoryId) : null;
  const isActive = req.query.isActive;
  const search = cleanText(req.query.search, 120);

  const conditions = [];
  const params = [];

  if (categoryId) {
    conditions.push('b.category_id = ?');
    params.push(categoryId);
  }
  if (isActive === '1' || isActive === 'true') {
    conditions.push('b.is_active = 1');
  } else if (isActive === '0' || isActive === 'false') {
    conditions.push('b.is_active = 0');
  }
  if (search) {
    conditions.push('(b.title LIKE ? OR b.excerpt LIKE ? OR b.slug LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM blogs b ${whereSql}`, params);
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug
     FROM blogs b
     INNER JOIN blog_categories bc ON bc.id = b.category_id
     ${whereSql}
     ORDER BY b.sort_order ASC, b.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return sendSuccess(res, {
    message: 'Blogs fetched',
    data: rows.map(mapBlog),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

const getAdminBlog = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [rows] = await pool.query(
    `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug
     FROM blogs b
     INNER JOIN blog_categories bc ON bc.id = b.category_id
     WHERE b.id = ? LIMIT 1`,
    [id],
  );
  if (!rows[0]) return next(new AppError('Blog post not found', 404));
  return sendSuccess(res, { message: 'Blog post fetched', data: mapBlog(rows[0]) });
});

const createBlog = asyncHandler(async (req, res) => {
  const b = req.body;
  const title = cleanText(b.title, 255);
  const slug = cleanSlug(b.slug || title);
  const contentArr = Array.isArray(b.content)
    ? b.content.map((p) => cleanText(p, 8000)).filter(Boolean)
    : [];
  const takeawaysArr = Array.isArray(b.keyTakeaways ?? b.key_takeaways)
    ? (b.keyTakeaways ?? b.key_takeaways).map((t) => cleanText(t, 500)).filter(Boolean)
    : [];

  const [result] = await pool.query(
    `INSERT INTO blogs
     (category_id, slug, title, excerpt, quote, content, key_takeaways, author, author_role,
      published_date, read_time, image_path, sort_order, is_active, meta_title, meta_description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(b.categoryId ?? b.category_id),
      slug,
      title,
      cleanText(b.excerpt, 2000),
      cleanText(b.quote, 1500) || null,
      JSON.stringify(contentArr),
      JSON.stringify(takeawaysArr),
      cleanText(b.author || 'Galaxy Ventures Team', 150),
      cleanText(b.authorRole ?? b.author_role ?? 'Property Management Desk', 150),
      cleanText(b.date ?? b.publishedDate ?? b.published_date ?? '', 60),
      cleanText(b.readTime ?? b.read_time ?? '5 min read', 50),
      cleanText(b.image ?? b.imagePath ?? b.image_path, 500),
      toPositiveInt(b.sortOrder ?? b.sort_order, 0),
      toBoolInt(b.isActive ?? b.is_active, 1),
      cleanText(b.metaTitle ?? b.meta_title, 255),
      cleanText(b.metaDescription ?? b.meta_description, 2000) || null,
    ],
  );

  const [rows] = await pool.query(
    `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug
     FROM blogs b INNER JOIN blog_categories bc ON bc.id = b.category_id WHERE b.id = ? LIMIT 1`,
    [result.insertId],
  );
  return sendSuccess(res, { statusCode: 201, message: 'Blog post created', data: mapBlog(rows[0]) });
});

const updateBlog = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM blogs WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Blog post not found', 404));
  const cur = existing[0];
  const b = req.body;

  const contentJson =
    b.content !== undefined
      ? JSON.stringify(
          Array.isArray(b.content) ? b.content.map((p) => cleanText(p, 8000)).filter(Boolean) : [],
        )
      : cur.content;

  const takeawaysRaw = b.keyTakeaways ?? b.key_takeaways;
  const takeawaysJson =
    takeawaysRaw !== undefined
      ? JSON.stringify(
          Array.isArray(takeawaysRaw) ? takeawaysRaw.map((t) => cleanText(t, 500)).filter(Boolean) : [],
        )
      : cur.key_takeaways;

  const fields = {
    category_id: Number(b.categoryId ?? b.category_id ?? cur.category_id),
    slug: cleanSlug(b.slug ?? cur.slug) || cur.slug,
    title: cleanText(b.title ?? cur.title, 255),
    excerpt: cleanText(b.excerpt ?? cur.excerpt, 2000),
    quote: b.quote !== undefined ? cleanText(b.quote, 1500) || null : cur.quote,
    content: contentJson,
    key_takeaways: takeawaysJson,
    author: cleanText(b.author ?? cur.author, 150),
    author_role: cleanText(b.authorRole ?? b.author_role ?? cur.author_role, 150),
    published_date: cleanText(b.date ?? b.publishedDate ?? b.published_date ?? cur.published_date, 60),
    read_time: cleanText(b.readTime ?? b.read_time ?? cur.read_time, 50),
    image_path: cleanText(b.image ?? b.imagePath ?? b.image_path ?? cur.image_path, 500),
    sort_order: toPositiveInt(b.sortOrder ?? b.sort_order ?? cur.sort_order, cur.sort_order),
    is_active: toBoolInt(b.isActive ?? b.is_active, cur.is_active),
    meta_title: cleanText(b.metaTitle ?? b.meta_title ?? cur.meta_title, 255),
    meta_description:
      b.metaDescription !== undefined || b.meta_description !== undefined
        ? cleanText(b.metaDescription ?? b.meta_description, 2000) || null
        : cur.meta_description,
  };

  await pool.query('UPDATE blogs SET ? WHERE id = ?', [fields, id]);
  const [rows] = await pool.query(
    `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug
     FROM blogs b INNER JOIN blog_categories bc ON bc.id = b.category_id WHERE b.id = ? LIMIT 1`,
    [id],
  );
  return sendSuccess(res, { message: 'Blog post updated', data: mapBlog(rows[0]) });
});

const deleteBlog = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM blogs WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Blog post not found', 404));
  return sendSuccess(res, { message: 'Blog post deleted', data: { id } });
});

module.exports = {
  listBlogCategories,
  createBlogCategory,
  updateBlogCategory,
  deleteBlogCategory,
  listAdminBlogs,
  getAdminBlog,
  createBlog,
  updateBlog,
  deleteBlog,
};
