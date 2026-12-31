const { pool } = require('../config/db');
const { mapTestimonial } = require('../utils/contentMappers');
const { cleanSlug, cleanText, toBoolInt, toPositiveInt } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const listTestimonials = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Testimonials fetched', data: rows.map(mapTestimonial) });
});

const createTestimonial = asyncHandler(async (req, res) => {
  const b = req.body;
  const clientKey = cleanSlug(b.clientKey ?? b.client_key ?? `rev-${Date.now()}`);
  const rating = Math.min(5, Math.max(1, Number(b.rating || 5)));

  const [result] = await pool.query(
    `INSERT INTO testimonials (client_key, client_name, client_role, quote, rating, show_in_hero_marquee, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      clientKey,
      cleanText(b.name ?? b.clientName ?? b.client_name, 150),
      cleanText(b.role ?? b.clientRole ?? b.client_role, 150),
      cleanText(b.quote, 2000),
      rating,
      toBoolInt(b.showInHeroMarquee ?? b.show_in_hero_marquee, 1),
      toPositiveInt(b.sortOrder ?? b.sort_order, 0),
      toBoolInt(b.isActive ?? b.is_active, 1),
    ],
  );
  const [rows] = await pool.query('SELECT * FROM testimonials WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Testimonial created', data: mapTestimonial(rows[0]) });
});

const updateTestimonial = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM testimonials WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Testimonial not found', 404));
  const cur = existing[0];
  const b = req.body;

  const rating = b.rating !== undefined ? Math.min(5, Math.max(1, Number(b.rating))) : cur.rating;

  const fields = {
    client_key: cleanSlug(b.clientKey ?? b.client_key ?? cur.client_key) || cur.client_key,
    client_name: cleanText(b.name ?? b.clientName ?? b.client_name ?? cur.client_name, 150),
    client_role: cleanText(b.role ?? b.clientRole ?? b.client_role ?? cur.client_role, 150),
    quote: cleanText(b.quote ?? cur.quote, 2000),
    rating,
    show_in_hero_marquee: toBoolInt(b.showInHeroMarquee ?? b.show_in_hero_marquee, cur.show_in_hero_marquee),
    sort_order: toPositiveInt(b.sortOrder ?? b.sort_order ?? cur.sort_order, cur.sort_order),
    is_active: toBoolInt(b.isActive ?? b.is_active, cur.is_active),
  };

  await pool.query('UPDATE testimonials SET ? WHERE id = ?', [fields, id]);
  const [rows] = await pool.query('SELECT * FROM testimonials WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Testimonial updated', data: mapTestimonial(rows[0]) });
});

const deleteTestimonial = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM testimonials WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Testimonial not found', 404));
  return sendSuccess(res, { message: 'Testimonial deleted', data: { id } });
});

module.exports = {
  listTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
};
