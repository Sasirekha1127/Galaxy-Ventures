const { pool, parseJsonField, withTransaction } = require('../config/db');
const { fetchServicesWithRelations } = require('../utils/contentMappers');
const { cleanSlug, cleanText, parsePagination, toBoolInt, toPositiveInt } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const getServicesOverview = asyncHandler(async (req, res, next) => {
  const [rows] = await pool.query('SELECT * FROM services_overview_settings ORDER BY id ASC LIMIT 1');
  if (!rows[0]) return next(new AppError('Services overview settings not found', 404));
  const row = rows[0];
  return sendSuccess(res, {
    message: 'Services overview fetched',
    data: {
      id: row.id,
      eyebrow: row.eyebrow,
      title: row.title,
      description: row.description,
      highlights: parseJsonField(row.highlights, []),
      bgImage: row.bg_image,
      updatedAt: row.updated_at,
    },
  });
});

const updateServicesOverview = asyncHandler(async (req, res, next) => {
  const [rows] = await pool.query('SELECT * FROM services_overview_settings ORDER BY id ASC LIMIT 1');
  if (!rows[0]) return next(new AppError('Services overview settings not found', 404));
  const cur = rows[0];
  const b = req.body;

  const highlightsJson =
    b.highlights !== undefined
      ? JSON.stringify(Array.isArray(b.highlights) ? b.highlights.map((h) => cleanText(h, 255)).filter(Boolean) : [])
      : cur.highlights;

  const fields = {
    eyebrow: cleanText(b.eyebrow ?? cur.eyebrow, 180),
    title: cleanText(b.title ?? cur.title, 255),
    description: cleanText(b.description ?? cur.description, 4000),
    highlights: highlightsJson,
    bg_image: cleanText(b.bgImage ?? b.bg_image ?? cur.bg_image, 500),
  };

  await pool.query('UPDATE services_overview_settings SET ? WHERE id = ?', [fields, cur.id]);
  const [updated] = await pool.query('SELECT * FROM services_overview_settings WHERE id = ? LIMIT 1', [cur.id]);
  return sendSuccess(res, {
    message: 'Services overview updated',
    data: {
      id: updated[0].id,
      eyebrow: updated[0].eyebrow,
      title: updated[0].title,
      description: updated[0].description,
      highlights: parseJsonField(updated[0].highlights, []),
      bgImage: updated[0].bg_image,
      updatedAt: updated[0].updated_at,
    },
  });
});

const listServiceCategories = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT sc.*, COUNT(s.id) AS service_count
     FROM service_categories sc
     LEFT JOIN services s ON s.category_id = sc.id
     GROUP BY sc.id
     ORDER BY sc.sort_order ASC, sc.id ASC`,
  );
  return sendSuccess(res, { message: 'Service categories fetched', data: rows });
});

const createServiceCategory = asyncHandler(async (req, res) => {
  const name = cleanText(req.body.name, 120);
  const slug = cleanSlug(req.body.slug || name);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order, 0);
  const isActive = toBoolInt(req.body.isActive ?? req.body.is_active, 1);

  const [result] = await pool.query(
    'INSERT INTO service_categories (name, slug, sort_order, is_active) VALUES (?, ?, ?, ?)',
    [name, slug, sortOrder, isActive],
  );
  const [rows] = await pool.query('SELECT * FROM service_categories WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Service category created', data: rows[0] });
});

const updateServiceCategory = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM service_categories WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Service category not found', 404));
  const cur = existing[0];

  const name = cleanText(req.body.name ?? cur.name, 120);
  const slug = cleanSlug(req.body.slug ?? cur.slug) || cur.slug;
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order ?? cur.sort_order, cur.sort_order);
  const isActive = toBoolInt(req.body.isActive ?? req.body.is_active, cur.is_active);

  await pool.query(
    'UPDATE service_categories SET name = ?, slug = ?, sort_order = ?, is_active = ? WHERE id = ?',
    [name, slug, sortOrder, isActive, id],
  );
  const [rows] = await pool.query('SELECT * FROM service_categories WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Service category updated', data: rows[0] });
});

const deleteServiceCategory = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM service_categories WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Service category not found', 404));
  return sendSuccess(res, { message: 'Service category deleted', data: { id } });
});

const listAdminServices = asyncHandler(async (req, res) => {
  const search = cleanText(req.query.search, 120).toLowerCase();
  const categoryId = req.query.categoryId ? Number(req.query.categoryId) : null;
  const isActiveFilter = req.query.isActive;

  let services = await fetchServicesWithRelations({ onlyActive: false });
  if (categoryId) {
    services = services.filter((s) => s.categoryId === categoryId);
  }
  if (isActiveFilter === '1' || isActiveFilter === 'true') {
    services = services.filter((s) => s.isActive);
  } else if (isActiveFilter === '0' || isActiveFilter === 'false') {
    services = services.filter((s) => !s.isActive);
  }
  if (search) {
    services = services.filter(
      (s) =>
        s.title.toLowerCase().includes(search) ||
        s.slug.toLowerCase().includes(search) ||
        s.category.toLowerCase().includes(search),
    );
  }

  if (req.query.page !== undefined || req.query.limit !== undefined) {
    const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 20, maxLimit: 100 });
    const total = services.length;
    const paged = services.slice(offset, offset + limit);
    return sendSuccess(res, {
      message: 'Services fetched',
      data: paged,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  }

  return sendSuccess(res, { message: 'Services fetched', data: services });
});

const getAdminService = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const services = await fetchServicesWithRelations({ onlyActive: false });
  const service = services.find((s) => s.dbId === id);
  if (!service) return next(new AppError('Service not found', 404));
  return sendSuccess(res, { message: 'Service fetched', data: service });
});

async function replaceServiceChildren(conn, serviceId, body) {
  if (Array.isArray(body.deliverables)) {
    await conn.query('DELETE FROM service_deliverables WHERE service_id = ?', [serviceId]);
    for (let i = 0; i < body.deliverables.length; i += 1) {
      const item = body.deliverables[i];
      const text = cleanText(typeof item === 'string' ? item : item?.text ?? item?.item_text, 350);
      if (text) {
        await conn.query(
          'INSERT INTO service_deliverables (service_id, item_text, sort_order) VALUES (?, ?, ?)',
          [serviceId, text, toPositiveInt(item?.sortOrder ?? i + 1, i + 1)],
        );
      }
    }
  }

  const idealList = body.idealFor ?? body.idealAudiences;
  if (Array.isArray(idealList)) {
    await conn.query('DELETE FROM service_ideal_audiences WHERE service_id = ?', [serviceId]);
    for (let i = 0; i < idealList.length; i += 1) {
      const item = idealList[i];
      const label = cleanText(typeof item === 'string' ? item : item?.label ?? item?.audience_label, 200);
      if (label) {
        await conn.query(
          'INSERT INTO service_ideal_audiences (service_id, audience_label, sort_order) VALUES (?, ?, ?)',
          [serviceId, label, toPositiveInt(item?.sortOrder ?? i + 1, i + 1)],
        );
      }
    }
  }

  if (Array.isArray(body.processSteps)) {
    await conn.query('DELETE FROM service_process_steps WHERE service_id = ?', [serviceId]);
    for (let i = 0; i < body.processSteps.length; i += 1) {
      const st = body.processSteps[i];
      const stepNum = cleanText(st?.step ?? st?.step_number ?? String(i + 1).padStart(2, '0'), 20);
      const title = cleanText(st?.title, 180);
      const desc = cleanText(st?.text ?? st?.description, 2000);
      if (title && desc) {
        await conn.query(
          'INSERT INTO service_process_steps (service_id, step_number, title, description, sort_order) VALUES (?, ?, ?, ?, ?)',
          [serviceId, stepNum, title, desc, toPositiveInt(st?.sortOrder ?? i + 1, i + 1)],
        );
      }
    }
  }
}

const createService = asyncHandler(async (req, res) => {
  const b = req.body;
  const title = cleanText(b.title, 180);
  const slug = cleanSlug(b.slug || title);

  const createdId = await withTransaction(async (conn) => {
    const [result] = await conn.query(
      `INSERT INTO services
       (category_id, slug, service_number, title, tagline, short_description, popup_summary, overview,
        turnaround, reporting, image_path, sort_order, show_in_home_slider, show_in_popup, is_active, meta_title, meta_description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        Number(b.categoryId ?? b.category_id),
        slug,
        cleanText(b.number ?? b.serviceNumber ?? b.service_number ?? '01', 20),
        title,
        cleanText(b.tagline, 300),
        cleanText(b.description ?? b.shortDescription ?? b.short_description, 2000),
        cleanText(b.popupSummary ?? b.popup_summary, 300),
        cleanText(b.overview, 5000),
        cleanText(b.turnaround, 200),
        cleanText(b.reporting, 200),
        cleanText(b.image ?? b.imagePath ?? b.image_path, 500),
        toPositiveInt(b.sortOrder ?? b.sort_order, 0),
        toBoolInt(b.showInHomeSlider ?? b.show_in_home_slider, 1),
        toBoolInt(b.showInPopup ?? b.show_in_popup, 1),
        toBoolInt(b.isActive ?? b.is_active, 1),
        cleanText(b.metaTitle ?? b.meta_title, 255),
        cleanText(b.metaDescription ?? b.meta_description, 2000) || null,
      ],
    );
    await replaceServiceChildren(conn, result.insertId, b);
    return result.insertId;
  });

  const all = await fetchServicesWithRelations({ onlyActive: false });
  const created = all.find((s) => s.dbId === createdId);
  return sendSuccess(res, { statusCode: 201, message: 'Service created', data: created });
});

const updateService = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM services WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Service not found', 404));
  const cur = existing[0];
  const b = req.body;

  await withTransaction(async (conn) => {
    const fields = {
      category_id: Number(b.categoryId ?? b.category_id ?? cur.category_id),
      slug: cleanSlug(b.slug ?? cur.slug) || cur.slug,
      service_number: cleanText(b.number ?? b.serviceNumber ?? b.service_number ?? cur.service_number, 20),
      title: cleanText(b.title ?? cur.title, 180),
      tagline: cleanText(b.tagline ?? cur.tagline, 300),
      short_description: cleanText(
        b.description ?? b.shortDescription ?? b.short_description ?? cur.short_description,
        2000,
      ),
      popup_summary: cleanText(b.popupSummary ?? b.popup_summary ?? cur.popup_summary, 300),
      overview: cleanText(b.overview ?? cur.overview, 5000),
      turnaround: cleanText(b.turnaround ?? cur.turnaround, 200),
      reporting: cleanText(b.reporting ?? cur.reporting, 200),
      image_path: cleanText(b.image ?? b.imagePath ?? b.image_path ?? cur.image_path, 500),
      sort_order: toPositiveInt(b.sortOrder ?? b.sort_order ?? cur.sort_order, cur.sort_order),
      show_in_home_slider: toBoolInt(b.showInHomeSlider ?? b.show_in_home_slider, cur.show_in_home_slider),
      show_in_popup: toBoolInt(b.showInPopup ?? b.show_in_popup, cur.show_in_popup),
      is_active: toBoolInt(b.isActive ?? b.is_active, cur.is_active),
      meta_title: cleanText(b.metaTitle ?? b.meta_title ?? cur.meta_title, 255),
      meta_description:
        b.metaDescription !== undefined || b.meta_description !== undefined
          ? cleanText(b.metaDescription ?? b.meta_description, 2000) || null
          : cur.meta_description,
    };

    await conn.query('UPDATE services SET ? WHERE id = ?', [fields, id]);
    await replaceServiceChildren(conn, id, b);
  });

  const all = await fetchServicesWithRelations({ onlyActive: false });
  const updated = all.find((s) => s.dbId === id);
  return sendSuccess(res, { message: 'Service updated', data: updated });
});

const deleteService = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM services WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Service not found', 404));
  return sendSuccess(res, { message: 'Service deleted', data: { id } });
});

async function ensureServiceExists(serviceId) {
  const [rows] = await pool.query('SELECT id FROM services WHERE id = ? LIMIT 1', [serviceId]);
  if (!rows[0]) throw new AppError('Service not found', 404);
}

// Deliverables sub-resource
const listDeliverables = asyncHandler(async (req, res) => {
  const serviceId = Number(req.params.serviceId);
  await ensureServiceExists(serviceId);
  const [rows] = await pool.query(
    'SELECT * FROM service_deliverables WHERE service_id = ? ORDER BY sort_order ASC, id ASC',
    [serviceId],
  );
  return sendSuccess(res, { message: 'Service deliverables fetched', data: rows });
});

const createDeliverable = asyncHandler(async (req, res) => {
  const serviceId = Number(req.params.serviceId);
  await ensureServiceExists(serviceId);
  const itemText = cleanText(req.body.text ?? req.body.itemText ?? req.body.item_text, 350);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order, 0);

  const [result] = await pool.query(
    'INSERT INTO service_deliverables (service_id, item_text, sort_order) VALUES (?, ?, ?)',
    [serviceId, itemText, sortOrder],
  );
  const [rows] = await pool.query('SELECT * FROM service_deliverables WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Deliverable added', data: rows[0] });
});

const updateDeliverable = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM service_deliverables WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Deliverable not found', 404));
  const cur = existing[0];

  const itemText = cleanText(req.body.text ?? req.body.itemText ?? req.body.item_text ?? cur.item_text, 350);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order ?? cur.sort_order, cur.sort_order);

  await pool.query('UPDATE service_deliverables SET item_text = ?, sort_order = ? WHERE id = ?', [
    itemText,
    sortOrder,
    id,
  ]);
  const [rows] = await pool.query('SELECT * FROM service_deliverables WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Deliverable updated', data: rows[0] });
});

const deleteDeliverable = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM service_deliverables WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Deliverable not found', 404));
  return sendSuccess(res, { message: 'Deliverable deleted', data: { id } });
});

// Ideal audiences sub-resource
const listIdealAudiences = asyncHandler(async (req, res) => {
  const serviceId = Number(req.params.serviceId);
  await ensureServiceExists(serviceId);
  const [rows] = await pool.query(
    'SELECT * FROM service_ideal_audiences WHERE service_id = ? ORDER BY sort_order ASC, id ASC',
    [serviceId],
  );
  return sendSuccess(res, { message: 'Service ideal audiences fetched', data: rows });
});

const createIdealAudience = asyncHandler(async (req, res) => {
  const serviceId = Number(req.params.serviceId);
  await ensureServiceExists(serviceId);
  const label = cleanText(req.body.label ?? req.body.audienceLabel ?? req.body.audience_label, 200);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order, 0);

  const [result] = await pool.query(
    'INSERT INTO service_ideal_audiences (service_id, audience_label, sort_order) VALUES (?, ?, ?)',
    [serviceId, label, sortOrder],
  );
  const [rows] = await pool.query('SELECT * FROM service_ideal_audiences WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Ideal audience added', data: rows[0] });
});

const updateIdealAudience = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM service_ideal_audiences WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Ideal audience not found', 404));
  const cur = existing[0];

  const label = cleanText(
    req.body.label ?? req.body.audienceLabel ?? req.body.audience_label ?? cur.audience_label,
    200,
  );
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order ?? cur.sort_order, cur.sort_order);

  await pool.query('UPDATE service_ideal_audiences SET audience_label = ?, sort_order = ? WHERE id = ?', [
    label,
    sortOrder,
    id,
  ]);
  const [rows] = await pool.query('SELECT * FROM service_ideal_audiences WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Ideal audience updated', data: rows[0] });
});

const deleteIdealAudience = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM service_ideal_audiences WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Ideal audience not found', 404));
  return sendSuccess(res, { message: 'Ideal audience deleted', data: { id } });
});

// Process steps sub-resource
const listProcessSteps = asyncHandler(async (req, res) => {
  const serviceId = Number(req.params.serviceId);
  await ensureServiceExists(serviceId);
  const [rows] = await pool.query(
    'SELECT * FROM service_process_steps WHERE service_id = ? ORDER BY sort_order ASC, id ASC',
    [serviceId],
  );
  return sendSuccess(res, { message: 'Service process steps fetched', data: rows });
});

const createProcessStep = asyncHandler(async (req, res) => {
  const serviceId = Number(req.params.serviceId);
  await ensureServiceExists(serviceId);
  const stepNumber = cleanText(req.body.step ?? req.body.stepNumber ?? req.body.step_number, 20);
  const title = cleanText(req.body.title, 180);
  const description = cleanText(req.body.text ?? req.body.description, 2000);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order, 0);

  const [result] = await pool.query(
    'INSERT INTO service_process_steps (service_id, step_number, title, description, sort_order) VALUES (?, ?, ?, ?, ?)',
    [serviceId, stepNumber, title, description, sortOrder],
  );
  const [rows] = await pool.query('SELECT * FROM service_process_steps WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Process step added', data: rows[0] });
});

const updateProcessStep = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM service_process_steps WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Process step not found', 404));
  const cur = existing[0];

  const stepNumber = cleanText(req.body.step ?? req.body.stepNumber ?? req.body.step_number ?? cur.step_number, 20);
  const title = cleanText(req.body.title ?? cur.title, 180);
  const description = cleanText(req.body.text ?? req.body.description ?? cur.description, 2000);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order ?? cur.sort_order, cur.sort_order);

  await pool.query(
    'UPDATE service_process_steps SET step_number = ?, title = ?, description = ?, sort_order = ? WHERE id = ?',
    [stepNumber, title, description, sortOrder, id],
  );
  const [rows] = await pool.query('SELECT * FROM service_process_steps WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Process step updated', data: rows[0] });
});

const deleteProcessStep = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM service_process_steps WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Process step not found', 404));
  return sendSuccess(res, { message: 'Process step deleted', data: { id } });
});

module.exports = {
  getServicesOverview,
  updateServicesOverview,
  listServiceCategories,
  createServiceCategory,
  updateServiceCategory,
  deleteServiceCategory,
  listAdminServices,
  getAdminService,
  createService,
  updateService,
  deleteService,
  listDeliverables,
  createDeliverable,
  updateDeliverable,
  deleteDeliverable,
  listIdealAudiences,
  createIdealAudience,
  updateIdealAudience,
  deleteIdealAudience,
  listProcessSteps,
  createProcessStep,
  updateProcessStep,
  deleteProcessStep,
};
