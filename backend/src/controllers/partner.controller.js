const { pool } = require('../config/db');
const { cleanText, parsePagination, toBoolInt } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

// Public: Submit Partner With Us enquiry (with duplicate guard)
const submitPartnerEnquiry = asyncHandler(async (req, res, next) => {
  const fullName = cleanText(req.body.fullName ?? req.body.full_name, 150);
  const email = cleanText(req.body.email, 191);
  const phone = cleanText(req.body.phone, 50);
  const hasCurrentBusiness = toBoolInt(req.body.hasCurrentBusiness ?? req.body.has_current_business, 0);
  const businessName = hasCurrentBusiness
    ? cleanText(req.body.businessName ?? req.body.business_name, 200)
    : null;
  const businessBrief = hasCurrentBusiness
    ? cleanText(req.body.businessBrief ?? req.body.business_brief, 4000)
    : null;
  const preferredDate = cleanText(req.body.preferredDate ?? req.body.preferred_date, 20);
  const preferredTime = cleanText(req.body.preferredTime ?? req.body.preferred_time, 20);

  const [recentDuplicates] = await pool.query(
    `SELECT id FROM partner_enquiries
     WHERE LOWER(email) = LOWER(?)
       AND phone = ?
       AND preferred_date = ?
       AND preferred_time = ?
       AND created_at >= (NOW() - INTERVAL 2 MINUTE)
     LIMIT 1`,
    [email, phone, preferredDate, preferredTime],
  );

  if (recentDuplicates.length > 0) {
    return next(
      new AppError(
        'Your partnership request was already received moments ago. Our team will connect at your scheduled time.',
        409,
      ),
    );
  }

  const [result] = await pool.query(
    `INSERT INTO partner_enquiries
     (full_name, email, phone, has_current_business, business_name, business_brief, preferred_date, preferred_time, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
    [
      fullName,
      email,
      phone,
      hasCurrentBusiness,
      businessName,
      businessBrief,
      preferredDate,
      preferredTime,
    ],
  );

  const [rows] = await pool.query(
    'SELECT * FROM partner_enquiries WHERE id = ? LIMIT 1',
    [result.insertId],
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Thank you! Your partnership request has been submitted.',
    data: rows[0],
  });
});

// Admin: List Partner Enquiries
const listPartnerEnquiries = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const status = cleanText(req.query.status, 30);
  const hasBusiness = cleanText(req.query.hasBusiness, 10);
  const search = cleanText(req.query.search, 120);

  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    conditions.push('status = ?');
    params.push(status);
  }
  if (hasBusiness === 'yes') {
    conditions.push('has_current_business = 1');
  } else if (hasBusiness === 'no') {
    conditions.push('has_current_business = 0');
  }
  if (search) {
    conditions.push(
      '(full_name LIKE ? OR email LIKE ? OR phone LIKE ? OR business_name LIKE ? OR business_brief LIKE ?)',
    );
    const like = `%${search}%`;
    params.push(like, like, like, like, like);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM partner_enquiries ${whereSql}`,
    params,
  );
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT * FROM partner_enquiries ${whereSql} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return sendSuccess(res, {
    message: 'Partner enquiries fetched',
    data: rows,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

const getPartnerEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [rows] = await pool.query('SELECT * FROM partner_enquiries WHERE id = ? LIMIT 1', [id]);
  if (!rows[0]) return next(new AppError('Partner enquiry not found', 404));
  return sendSuccess(res, { message: 'Partner enquiry fetched', data: rows[0] });
});

const updatePartnerEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM partner_enquiries WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Partner enquiry not found', 404));

  const status = req.body.status !== undefined ? cleanText(req.body.status, 30) : existing[0].status;
  const adminNotes =
    req.body.adminNotes !== undefined || req.body.admin_notes !== undefined
      ? cleanText(req.body.adminNotes ?? req.body.admin_notes, 4000) || null
      : existing[0].admin_notes;

  await pool.query('UPDATE partner_enquiries SET status = ?, admin_notes = ? WHERE id = ?', [
    status,
    adminNotes,
    id,
  ]);
  const [rows] = await pool.query('SELECT * FROM partner_enquiries WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Partner enquiry updated', data: rows[0] });
});

const deletePartnerEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM partner_enquiries WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Partner enquiry not found', 404));
  return sendSuccess(res, { message: 'Partner enquiry deleted', data: { id } });
});

module.exports = {
  submitPartnerEnquiry,
  listPartnerEnquiries,
  getPartnerEnquiry,
  updatePartnerEnquiry,
  deletePartnerEnquiry,
};
