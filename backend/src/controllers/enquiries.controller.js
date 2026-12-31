const { pool } = require('../config/db');
const { cleanText, parsePagination } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

async function resolveServiceId(serviceName) {
  if (!serviceName) return null;
  const [rows] = await pool.query(
    'SELECT id FROM services WHERE LOWER(title) = LOWER(?) OR LOWER(slug) = LOWER(?) LIMIT 1',
    [serviceName, serviceName],
  );
  return rows[0]?.id || null;
}

const submitContactEnquiry = asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name, 150);
  const phone = cleanText(req.body.phone, 40);
  const email = cleanText(req.body.email, 191);
  const serviceName = cleanText(req.body.service || req.body.service_name, 180);
  const customService = cleanText(req.body.customService || req.body.custom_service, 200);
  const message = cleanText(req.body.message, 4000) || null;

  const serviceId = await resolveServiceId(serviceName);

  const [result] = await pool.query(
    `INSERT INTO contact_enquiries (service_id, name, phone, email, service_name, custom_service, message, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'new')`,
    [serviceId, name, phone, email, serviceName, customService, message],
  );

  const [rows] = await pool.query(
    'SELECT id, service_id, name, phone, email, service_name, custom_service, message, status, created_at FROM contact_enquiries WHERE id = ? LIMIT 1',
    [result.insertId],
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Thank you. Your contact enquiry has been submitted.',
    data: rows[0],
  });
});

const submitQuoteEnquiry = asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name, 150);
  const phone = cleanText(req.body.phone, 40);
  const email = cleanText(req.body.email, 191);
  const serviceName = cleanText(req.body.service || req.body.service_name, 180);
  const customService = cleanText(req.body.customService || req.body.custom_service, 200);
  const district = cleanText(req.body.district, 120);
  const city = cleanText(req.body.city, 120);
  const message = cleanText(req.body.message, 4000) || null;

  const serviceId = await resolveServiceId(serviceName);

  const [result] = await pool.query(
    `INSERT INTO quote_enquiries (service_id, name, phone, email, service_name, custom_service, district, city, message, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
    [serviceId, name, phone, email, serviceName, customService, district, city, message],
  );

  const [rows] = await pool.query(
    'SELECT id, service_id, name, phone, email, service_name, custom_service, district, city, message, status, created_at FROM quote_enquiries WHERE id = ? LIMIT 1',
    [result.insertId],
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Thank you. Your enquiry has been recorded.',
    data: rows[0],
  });
});

const listContactEnquiries = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const status = cleanText(req.query.status, 30);
  const search = cleanText(req.query.search, 120);

  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    conditions.push('ce.status = ?');
    params.push(status);
  }
  if (search) {
    conditions.push('(ce.name LIKE ? OR ce.phone LIKE ? OR ce.email LIKE ? OR ce.service_name LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM contact_enquiries ce ${whereSql}`, params);
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT ce.*, s.slug AS service_slug
     FROM contact_enquiries ce
     LEFT JOIN services s ON s.id = ce.service_id
     ${whereSql}
     ORDER BY ce.created_at DESC, ce.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return sendSuccess(res, {
    message: 'Contact enquiries fetched',
    data: rows,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

const getContactEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [rows] = await pool.query('SELECT * FROM contact_enquiries WHERE id = ? LIMIT 1', [id]);
  if (!rows[0]) return next(new AppError('Contact enquiry not found', 404));
  return sendSuccess(res, { message: 'Contact enquiry fetched', data: rows[0] });
});

const updateContactEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM contact_enquiries WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Contact enquiry not found', 404));

  const status = req.body.status !== undefined ? cleanText(req.body.status, 30) : existing[0].status;
  const adminNotes = req.body.adminNotes !== undefined
    ? cleanText(req.body.adminNotes, 4000)
    : req.body.admin_notes !== undefined
      ? cleanText(req.body.admin_notes, 4000)
      : existing[0].admin_notes;

  await pool.query(
    'UPDATE contact_enquiries SET status = ?, admin_notes = ? WHERE id = ?',
    [status, adminNotes, id],
  );

  const [updated] = await pool.query('SELECT * FROM contact_enquiries WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Contact enquiry updated', data: updated[0] });
});

const deleteContactEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM contact_enquiries WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Contact enquiry not found', 404));
  return sendSuccess(res, { message: 'Contact enquiry deleted', data: { id } });
});

const listQuoteEnquiries = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const status = cleanText(req.query.status, 30);
  const search = cleanText(req.query.search, 120);

  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    conditions.push('qe.status = ?');
    params.push(status);
  }
  if (search) {
    conditions.push(
      '(qe.name LIKE ? OR qe.phone LIKE ? OR qe.email LIKE ? OR qe.service_name LIKE ? OR qe.city LIKE ? OR qe.district LIKE ?)',
    );
    const like = `%${search}%`;
    params.push(like, like, like, like, like, like);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM quote_enquiries qe ${whereSql}`, params);
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT qe.*, s.slug AS service_slug
     FROM quote_enquiries qe
     LEFT JOIN services s ON s.id = qe.service_id
     ${whereSql}
     ORDER BY qe.created_at DESC, qe.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return sendSuccess(res, {
    message: 'Quote enquiries fetched',
    data: rows,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

const getQuoteEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [rows] = await pool.query('SELECT * FROM quote_enquiries WHERE id = ? LIMIT 1', [id]);
  if (!rows[0]) return next(new AppError('Quote enquiry not found', 404));
  return sendSuccess(res, { message: 'Quote enquiry fetched', data: rows[0] });
});

const updateQuoteEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM quote_enquiries WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Quote enquiry not found', 404));

  const status = req.body.status !== undefined ? cleanText(req.body.status, 30) : existing[0].status;
  const adminNotes = req.body.adminNotes !== undefined
    ? cleanText(req.body.adminNotes, 4000)
    : req.body.admin_notes !== undefined
      ? cleanText(req.body.admin_notes, 4000)
      : existing[0].admin_notes;

  await pool.query(
    'UPDATE quote_enquiries SET status = ?, admin_notes = ? WHERE id = ?',
    [status, adminNotes, id],
  );

  const [updated] = await pool.query('SELECT * FROM quote_enquiries WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Quote enquiry updated', data: updated[0] });
});

const deleteQuoteEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM quote_enquiries WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Quote enquiry not found', 404));
  return sendSuccess(res, { message: 'Quote enquiry deleted', data: { id } });
});

module.exports = {
  submitContactEnquiry,
  submitQuoteEnquiry,
  listContactEnquiries,
  getContactEnquiry,
  updateContactEnquiry,
  deleteContactEnquiry,
  listQuoteEnquiries,
  getQuoteEnquiry,
  updateQuoteEnquiry,
  deleteQuoteEnquiry,
};
