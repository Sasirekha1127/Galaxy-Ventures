const { pool, parseJsonField } = require('../config/db');
const { cleanSlug, cleanText, parsePagination, toBoolInt, toPositiveInt } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

function mapNriSections(row) {
  if (!row) return null;
  return {
    id: row.id,
    heroHeading: row.hero_heading,
    heroDescription: row.hero_description,
    heroImage: row.hero_image,
    heroPrimaryCta: row.hero_primary_cta,
    heroSecondaryCta: row.hero_secondary_cta,
    introEyebrow: row.intro_eyebrow,
    introHeading: row.intro_heading,
    introDescription: row.intro_description,
    introCards: parseJsonField(row.intro_cards, []),
    introImage: row.intro_image,
    servicesEyebrow: row.services_eyebrow,
    servicesHeading: row.services_heading,
    servicesSubtitle: row.services_subtitle,
    howEyebrow: row.how_eyebrow,
    howHeading: row.how_heading,
    whyEyebrow: row.why_eyebrow,
    whyHeading: row.why_heading,
    whyFeatures: parseJsonField(row.why_features, []),
    propertyTypes: parseJsonField(row.property_types, []),
    benefitsEyebrow: row.benefits_eyebrow,
    benefitsHeading: row.benefits_heading,
    benefitsDescription: row.benefits_description,
    benefitsItems: parseJsonField(row.benefits_items, []),
    benefitsImage: row.benefits_image,
    enquiryEyebrow: row.enquiry_eyebrow,
    enquiryHeading: row.enquiry_heading,
    enquirySubtitle: row.enquiry_subtitle,
    faqEyebrow: row.faq_eyebrow,
    faqHeading: row.faq_heading,
    finalCtaHeading: row.final_cta_heading,
    finalCtaDescription: row.final_cta_description,
    finalCtaButton: row.final_cta_button,
    finalCtaImage: row.final_cta_image,
    updatedAt: row.updated_at,
  };
}

function mapNriService(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.short_description,
    highlights: parseJsonField(row.highlights, []),
    image: row.image_path,
    ctaText: row.cta_text,
    enquiryCategory: row.enquiry_category,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

function mapNriHowStep(row) {
  return {
    id: row.id,
    step: row.step_number,
    icon: row.icon_key,
    image: row.image_path,
    title: row.title,
    description: row.description,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

function mapNriFaq(row) {
  return {
    id: row.id,
    question: row.question,
    answer: row.answer,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

// Public: Complete NRI services page payload
const getNriPage = asyncHandler(async (req, res) => {
  const [[sectionRows], [serviceRows], [stepRows], [faqRows]] = await Promise.all([
    pool.query('SELECT * FROM nri_page_sections ORDER BY id ASC LIMIT 1'),
    pool.query('SELECT * FROM nri_services WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT * FROM nri_how_steps WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT * FROM nri_faqs WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
  ]);

  return sendSuccess(res, {
    message: 'NRI services page data fetched',
    data: {
      sections: mapNriSections(sectionRows[0]),
      services: serviceRows.map(mapNriService),
      howSteps: stepRows.map(mapNriHowStep),
      faqs: faqRows.map(mapNriFaq),
    },
  });
});

// Public: Submit NRI Property Enquiry (with duplicate guard)
const submitNriEnquiry = asyncHandler(async (req, res, next) => {
  const fullName = cleanText(req.body.fullName ?? req.body.full_name, 150);
  const email = cleanText(req.body.email, 191);
  const countryOfResidence = cleanText(req.body.countryOfResidence ?? req.body.country_of_residence, 120);
  const whatsappNumber = cleanText(req.body.whatsappNumber ?? req.body.whatsapp_number, 50);
  const propertyLocation = cleanText(req.body.propertyLocation ?? req.body.property_location, 255);
  const propertyType = cleanText(req.body.propertyType ?? req.body.property_type, 120);
  const propertySize = cleanText(req.body.propertySize ?? req.body.property_size, 120);
  const requiredService = cleanText(req.body.requiredService ?? req.body.required_service, 180);
  const customService = cleanText(req.body.customService ?? req.body.custom_service, 180);
  const resolvedService =
    requiredService === 'Other' && customService
      ? `Other: ${customService}`.slice(0, 180)
      : requiredService;
  const message = cleanText(req.body.message, 4000) || null;

  // Guard against rapid duplicate double-submits within 2 minutes
  const [recentDuplicates] = await pool.query(
    `SELECT id FROM nri_enquiries
     WHERE LOWER(email) = LOWER(?)
       AND whatsapp_number = ?
       AND LOWER(property_location) = LOWER(?)
       AND LOWER(required_service) = LOWER(?)
       AND created_at >= (NOW() - INTERVAL 2 MINUTE)
     LIMIT 1`,
    [email, whatsappNumber, propertyLocation, resolvedService],
  );

  if (recentDuplicates.length > 0) {
    return next(
      new AppError(
        'Your enquiry was already submitted moments ago. Our NRI property desk will reach out shortly.',
        409,
      ),
    );
  }

  const [result] = await pool.query(
    `INSERT INTO nri_enquiries
     (full_name, email, country_of_residence, whatsapp_number, property_location,
      property_type, required_service, property_size, message, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`,
    [
      fullName,
      email,
      countryOfResidence,
      whatsappNumber,
      propertyLocation,
      propertyType,
      resolvedService,
      propertySize,
      message,
    ],
  );

  const [rows] = await pool.query(
    'SELECT * FROM nri_enquiries WHERE id = ? LIMIT 1',
    [result.insertId],
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Thank you. Your NRI property enquiry has been submitted successfully.',
    data: rows[0],
  });
});

// Admin: NRI Enquiries CRUD
const listNriEnquiries = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
  const status = cleanText(req.query.status, 30);
  const serviceFilter = cleanText(req.query.service, 180);
  const search = cleanText(req.query.search, 120);

  const conditions = [];
  const params = [];

  if (status && status !== 'all') {
    conditions.push('status = ?');
    params.push(status);
  }
  if (serviceFilter && serviceFilter !== 'all') {
    conditions.push('required_service LIKE ?');
    params.push(`${serviceFilter}%`);
  }
  if (search) {
    conditions.push(
      '(full_name LIKE ? OR email LIKE ? OR property_location LIKE ? OR whatsapp_number LIKE ? OR country_of_residence LIKE ?)',
    );
    const like = `%${search}%`;
    params.push(like, like, like, like, like);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM nri_enquiries ${whereSql}`,
    params,
  );
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT * FROM nri_enquiries ${whereSql} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset],
  );

  return sendSuccess(res, {
    message: 'NRI enquiries fetched',
    data: rows,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
  });
});

const getNriEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [rows] = await pool.query('SELECT * FROM nri_enquiries WHERE id = ? LIMIT 1', [id]);
  if (!rows[0]) return next(new AppError('NRI enquiry not found', 404));
  return sendSuccess(res, { message: 'NRI enquiry fetched', data: rows[0] });
});

const updateNriEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM nri_enquiries WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('NRI enquiry not found', 404));

  const status = req.body.status !== undefined ? cleanText(req.body.status, 30) : existing[0].status;
  const adminNotes =
    req.body.adminNotes !== undefined || req.body.admin_notes !== undefined
      ? cleanText(req.body.adminNotes ?? req.body.admin_notes, 4000) || null
      : existing[0].admin_notes;

  await pool.query('UPDATE nri_enquiries SET status = ?, admin_notes = ? WHERE id = ?', [
    status,
    adminNotes,
    id,
  ]);
  const [rows] = await pool.query('SELECT * FROM nri_enquiries WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'NRI enquiry updated', data: rows[0] });
});

const deleteNriEnquiry = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM nri_enquiries WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('NRI enquiry not found', 404));
  return sendSuccess(res, { message: 'NRI enquiry deleted', data: { id } });
});

// Admin: NRI Page Content & FAQs CMS management
const getAdminNriCms = asyncHandler(async (req, res) => {
  const [[sectionRows], [serviceRows], [stepRows], [faqRows]] = await Promise.all([
    pool.query('SELECT * FROM nri_page_sections ORDER BY id ASC LIMIT 1'),
    pool.query('SELECT * FROM nri_services ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT * FROM nri_how_steps ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT * FROM nri_faqs ORDER BY sort_order ASC, id ASC'),
  ]);

  return sendSuccess(res, {
    message: 'Admin NRI CMS fetched',
    data: {
      sections: mapNriSections(sectionRows[0]),
      services: serviceRows.map(mapNriService),
      howSteps: stepRows.map(mapNriHowStep),
      faqs: faqRows.map(mapNriFaq),
    },
  });
});

const updateNriSections = asyncHandler(async (req, res, next) => {
  const [rows] = await pool.query('SELECT * FROM nri_page_sections ORDER BY id ASC LIMIT 1');
  if (!rows[0]) return next(new AppError('NRI page sections record not found', 404));
  const cur = rows[0];
  const b = req.body;

  const fields = {
    hero_heading: cleanText(b.heroHeading ?? cur.hero_heading, 255),
    hero_description: cleanText(b.heroDescription ?? cur.hero_description, 4000),
    hero_image: cleanText(b.heroImage ?? cur.hero_image, 500),
    hero_primary_cta: cleanText(b.heroPrimaryCta ?? cur.hero_primary_cta, 80),
    hero_secondary_cta: cleanText(b.heroSecondaryCta ?? cur.hero_secondary_cta, 80),
    intro_eyebrow: cleanText(b.introEyebrow ?? cur.intro_eyebrow, 150),
    intro_heading: cleanText(b.introHeading ?? cur.intro_heading, 255),
    intro_description: cleanText(b.introDescription ?? cur.intro_description, 4000),
    intro_cards:
      b.introCards !== undefined
        ? JSON.stringify(Array.isArray(b.introCards) ? b.introCards : [])
        : cur.intro_cards,
    intro_image: cleanText(b.introImage ?? cur.intro_image, 500),
    services_eyebrow: cleanText(b.servicesEyebrow ?? cur.services_eyebrow, 150),
    services_heading: cleanText(b.servicesHeading ?? cur.services_heading, 255),
    services_subtitle: cleanText(b.servicesSubtitle ?? cur.services_subtitle, 400),
    how_eyebrow: cleanText(b.howEyebrow ?? cur.how_eyebrow, 150),
    how_heading: cleanText(b.howHeading ?? cur.how_heading, 255),
    why_eyebrow: cleanText(b.whyEyebrow ?? cur.why_eyebrow, 150),
    why_heading: cleanText(b.whyHeading ?? cur.why_heading, 255),
    why_features:
      b.whyFeatures !== undefined
        ? JSON.stringify(Array.isArray(b.whyFeatures) ? b.whyFeatures : [])
        : cur.why_features,
    property_types:
      b.propertyTypes !== undefined
        ? JSON.stringify(Array.isArray(b.propertyTypes) ? b.propertyTypes : [])
        : cur.property_types,
    benefits_eyebrow: cleanText(b.benefitsEyebrow ?? cur.benefits_eyebrow, 150),
    benefits_heading: cleanText(b.benefitsHeading ?? cur.benefits_heading, 255),
    benefits_description: cleanText(b.benefitsDescription ?? cur.benefits_description, 4000),
    benefits_items:
      b.benefitsItems !== undefined
        ? JSON.stringify(Array.isArray(b.benefitsItems) ? b.benefitsItems : [])
        : cur.benefits_items,
    enquiry_eyebrow: cleanText(b.enquiryEyebrow ?? cur.enquiry_eyebrow, 150),
    enquiry_heading: cleanText(b.enquiryHeading ?? cur.enquiry_heading, 255),
    enquiry_subtitle: cleanText(b.enquirySubtitle ?? cur.enquiry_subtitle, 400),
    faq_eyebrow: cleanText(b.faqEyebrow ?? cur.faq_eyebrow, 150),
    faq_heading: cleanText(b.faqHeading ?? cur.faq_heading, 255),
    final_cta_heading: cleanText(b.finalCtaHeading ?? cur.final_cta_heading, 255),
    final_cta_description: cleanText(b.finalCtaDescription ?? cur.final_cta_description, 500),
    final_cta_button: cleanText(b.finalCtaButton ?? cur.final_cta_button, 80),
    final_cta_image: cleanText(b.finalCtaImage ?? cur.final_cta_image, 500),
  };

  await pool.query('UPDATE nri_page_sections SET ? WHERE id = ?', [fields, cur.id]);
  const [updated] = await pool.query('SELECT * FROM nri_page_sections WHERE id = ? LIMIT 1', [cur.id]);
  return sendSuccess(res, { message: 'NRI sections updated', data: mapNriSections(updated[0]) });
});

const createNriFaq = asyncHandler(async (req, res) => {
  const b = req.body;
  const [result] = await pool.query(
    'INSERT INTO nri_faqs (question, answer, sort_order, is_active) VALUES (?, ?, ?, ?)',
    [
      cleanText(b.question, 300),
      cleanText(b.answer, 4000),
      toPositiveInt(b.sortOrder ?? b.sort_order, 1),
      toBoolInt(b.isActive ?? b.is_active, 1),
    ],
  );
  const [rows] = await pool.query('SELECT * FROM nri_faqs WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'NRI FAQ created', data: mapNriFaq(rows[0]) });
});

const updateNriFaq = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM nri_faqs WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('NRI FAQ not found', 404));
  const cur = existing[0];
  const b = req.body;

  await pool.query('UPDATE nri_faqs SET question = ?, answer = ?, sort_order = ?, is_active = ? WHERE id = ?', [
    cleanText(b.question ?? cur.question, 300),
    cleanText(b.answer ?? cur.answer, 4000),
    toPositiveInt(b.sortOrder ?? b.sort_order ?? cur.sort_order, cur.sort_order),
    toBoolInt(b.isActive ?? b.is_active, cur.is_active),
    id,
  ]);
  const [rows] = await pool.query('SELECT * FROM nri_faqs WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'NRI FAQ updated', data: mapNriFaq(rows[0]) });
});

const deleteNriFaq = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM nri_faqs WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('NRI FAQ not found', 404));
  return sendSuccess(res, { message: 'NRI FAQ deleted', data: { id } });
});

const createNriService = asyncHandler(async (req, res) => {
  const b = req.body;
  const title = cleanText(b.title, 180);
  const slug = cleanSlug(b.slug || title) || `nri-service-${Date.now()}`;
  const highlights = Array.isArray(b.highlights) ? b.highlights.map((h) => cleanText(h, 300)).filter(Boolean) : [];
  const [result] = await pool.query(
    `INSERT INTO nri_services (slug, title, short_description, highlights, image_path, cta_text, enquiry_category, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      title,
      cleanText(b.shortDescription ?? b.description, 2000),
      JSON.stringify(highlights),
      cleanText(b.image ?? b.imagePath, 500),
      cleanText(b.ctaText ?? 'Enquire Now', 80),
      cleanText(b.enquiryCategory ?? title, 80),
      toPositiveInt(b.sortOrder, 1),
      toBoolInt(b.isActive, 1),
    ],
  );
  const [rows] = await pool.query('SELECT * FROM nri_services WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'NRI service created', data: mapNriService(rows[0]) });
});

const updateNriService = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM nri_services WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('NRI service not found', 404));
  const cur = existing[0];
  const b = req.body;

  const highlightsJson =
    b.highlights !== undefined
      ? JSON.stringify(Array.isArray(b.highlights) ? b.highlights.map((h) => cleanText(h, 300)).filter(Boolean) : [])
      : cur.highlights;

  await pool.query(
    `UPDATE nri_services
     SET slug = ?, title = ?, short_description = ?, highlights = ?, image_path = ?, cta_text = ?, enquiry_category = ?, sort_order = ?, is_active = ?
     WHERE id = ?`,
    [
      cleanSlug(b.slug ?? cur.slug) || cur.slug,
      cleanText(b.title ?? cur.title, 180),
      cleanText(b.shortDescription ?? b.description ?? cur.short_description, 2000),
      highlightsJson,
      cleanText(b.image ?? b.imagePath ?? cur.image_path, 500),
      cleanText(b.ctaText ?? cur.cta_text, 80),
      cleanText(b.enquiryCategory ?? cur.enquiry_category, 80),
      toPositiveInt(b.sortOrder ?? cur.sort_order, cur.sort_order),
      toBoolInt(b.isActive, cur.is_active),
      id,
    ],
  );
  const [rows] = await pool.query('SELECT * FROM nri_services WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'NRI service updated', data: mapNriService(rows[0]) });
});

const deleteNriService = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM nri_services WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('NRI service not found', 404));
  return sendSuccess(res, { message: 'NRI service deleted', data: { id } });
});

module.exports = {
  getNriPage,
  submitNriEnquiry,
  listNriEnquiries,
  getNriEnquiry,
  updateNriEnquiry,
  deleteNriEnquiry,
  getAdminNriCms,
  updateNriSections,
  createNriFaq,
  updateNriFaq,
  deleteNriFaq,
  createNriService,
  updateNriService,
  deleteNriService,
};
