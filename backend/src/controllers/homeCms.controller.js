const { pool } = require('../config/db');
const {
  mapHomeContent,
  mapHeroSlide,
  mapRevealSlide,
  mapHowItWorksStep,
  mapWhyChooseUsItem,
} = require('../utils/contentMappers');
const { cleanSlug, cleanText, toBoolInt, toPositiveInt } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const getHomeContent = asyncHandler(async (req, res, next) => {
  const [rows] = await pool.query('SELECT * FROM home_page_content ORDER BY id ASC LIMIT 1');
  if (!rows[0]) return next(new AppError('Home page content record not found', 404));
  return sendSuccess(res, { message: 'Home page content fetched', data: mapHomeContent(rows[0]) });
});

const updateHomeContent = asyncHandler(async (req, res, next) => {
  const [rows] = await pool.query('SELECT * FROM home_page_content ORDER BY id ASC LIMIT 1');
  if (!rows[0]) return next(new AppError('Home page content record not found', 404));
  const cur = rows[0];
  const b = req.body;

  const pillarsRaw = b.aboutPillars ?? b.about_pillars;
  const pillarsJson =
    pillarsRaw !== undefined
      ? JSON.stringify(
        Array.isArray(pillarsRaw)
          ? pillarsRaw
            .map((p, idx) => ({
              no: cleanText(p?.no ?? String(idx + 1).padStart(2, '0'), 20),
              title: cleanText(p?.title, 150),
              text: cleanText(p?.text, 1000),
            }))
            .filter((p) => p.title || p.text)
          : [],
      )
      : cur.about_pillars;

  const fields = {
    about_eyebrow: cleanText(b.aboutEyebrow ?? b.about_eyebrow ?? cur.about_eyebrow, 150),
    about_title: cleanText(b.aboutTitle ?? b.about_title ?? cur.about_title, 255),
    about_lead: cleanText(b.aboutLead ?? b.about_lead ?? cur.about_lead, 4000),
    about_image: cleanText(b.aboutImage ?? b.about_image ?? cur.about_image, 500),
    about_badge_count: toPositiveInt(b.aboutBadgeCount ?? b.about_badge_count ?? cur.about_badge_count, 9),
    about_badge_label: cleanText(b.aboutBadgeLabel ?? b.about_badge_label ?? cur.about_badge_label, 120),
    about_badge_sublabel: cleanText(
      b.aboutBadgeSublabel ?? b.about_badge_sublabel ?? cur.about_badge_sublabel,
      120,
    ),
    about_pillars: pillarsJson,
    about_cta_text: cleanText(b.aboutCtaText ?? b.about_cta_text ?? cur.about_cta_text, 80),
    about_cta_link: cleanText(b.aboutCtaLink ?? b.about_cta_link ?? cur.about_cta_link, 255) || '/about',
    about_secondary_cta_text: cleanText(
      b.aboutSecondaryCtaText ?? b.about_secondary_cta_text ?? cur.about_secondary_cta_text,
      80,
    ),
    about_secondary_cta_link:
      cleanText(b.aboutSecondaryCtaLink ?? b.about_secondary_cta_link ?? cur.about_secondary_cta_link, 255) ||
      '/services',
    services_eyebrow: cleanText(b.servicesEyebrow ?? b.services_eyebrow ?? cur.services_eyebrow, 150),
    services_title: cleanText(b.servicesTitle ?? b.services_title ?? cur.services_title, 255),
    services_cta_text: cleanText(b.servicesCtaText ?? b.services_cta_text ?? cur.services_cta_text, 80),
    services_bg_image: cleanText(b.servicesBgImage ?? b.services_bg_image ?? cur.services_bg_image, 500),
    how_eyebrow: cleanText(b.howEyebrow ?? b.how_eyebrow ?? cur.how_eyebrow, 150),
    how_title: cleanText(b.howTitle ?? b.how_title ?? cur.how_title, 255),
    how_subtitle: cleanText(b.howSubtitle ?? b.how_subtitle ?? cur.how_subtitle, 255),
    how_bg_image: cleanText(b.howBgImage ?? b.how_bg_image ?? cur.how_bg_image, 500),
    why_label: cleanText(b.whyLabel ?? b.why_label ?? cur.why_label, 150),
    why_title: cleanText(b.whyTitle ?? b.why_title ?? cur.why_title, 255),
    testimonial_label: cleanText(b.testimonialLabel ?? b.testimonial_label ?? cur.testimonial_label, 150),
    testimonial_title: cleanText(b.testimonialTitle ?? b.testimonial_title ?? cur.testimonial_title, 255),
    testimonial_summary: cleanText(b.testimonialSummary ?? b.testimonial_summary ?? cur.testimonial_summary, 255),
  };

  await pool.query('UPDATE home_page_content SET ? WHERE id = ?', [fields, cur.id]);
  const [updated] = await pool.query('SELECT * FROM home_page_content WHERE id = ? LIMIT 1', [cur.id]);
  return sendSuccess(res, { message: 'Home page content updated', data: mapHomeContent(updated[0]) });
});

const listHeroSlides = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM hero_slides ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Hero slides fetched', data: rows.map(mapHeroSlide) });
});

const createHeroSlide = asyncHandler(async (req, res) => {
  const b = req.body;
  const slug = cleanSlug(b.slug || b.titleLine1 || `slide-${Date.now()}`);
  const accents = Array.isArray(b.titleAccents ?? b.title_accents)
    ? (b.titleAccents ?? b.title_accents).map((w) => cleanText(w, 60)).filter(Boolean)
    : [];

  const [result] = await pool.query(
    `INSERT INTO hero_slides
     (slug, tag_line, title_line_1, title_line_2, title_accents, description, cta_text, cta_link, background_image, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slug,
      cleanText(b.tagLine ?? b.tag_line, 255),
      cleanText(b.titleLine1 ?? b.title_line_1, 150),
      cleanText(b.titleLine2 ?? b.title_line_2, 150),
      JSON.stringify(accents),
      cleanText(b.description, 2000) || null,
      cleanText(b.ctaText ?? b.cta_text ?? 'Explore Services', 80),
      cleanText(b.ctaLink ?? b.cta_link ?? '/services', 255),
      cleanText(b.background ?? b.backgroundImage ?? b.background_image, 500),
      toPositiveInt(b.sortOrder ?? b.sort_order, 0),
      toBoolInt(b.isActive ?? b.is_active, 1),
    ],
  );
  const [rows] = await pool.query('SELECT * FROM hero_slides WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Hero slide created', data: mapHeroSlide(rows[0]) });
});

const updateHeroSlide = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM hero_slides WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Hero slide not found', 404));
  const cur = existing[0];
  const b = req.body;

  const accentsRaw = b.titleAccents ?? b.title_accents;
  const accentsJson =
    accentsRaw !== undefined
      ? JSON.stringify(
        Array.isArray(accentsRaw) ? accentsRaw.map((w) => cleanText(w, 60)).filter(Boolean) : [],
      )
      : cur.title_accents;

  const fields = {
    slug: cleanSlug(b.slug ?? cur.slug) || cur.slug,
    tag_line: cleanText(b.tagLine ?? b.tag_line ?? cur.tag_line, 255),
    title_line_1: cleanText(b.titleLine1 ?? b.title_line_1 ?? cur.title_line_1, 150),
    title_line_2: cleanText(b.titleLine2 ?? b.title_line_2 ?? cur.title_line_2, 150),
    title_accents: accentsJson,
    description: b.description !== undefined ? cleanText(b.description, 2000) || null : cur.description,
    cta_text: cleanText(b.ctaText ?? b.cta_text ?? cur.cta_text, 80),
    cta_link: cleanText(b.ctaLink ?? b.cta_link ?? cur.cta_link, 255),
    background_image: cleanText(
      b.background ?? b.backgroundImage ?? b.background_image ?? cur.background_image,
      500,
    ),
    sort_order: toPositiveInt(b.sortOrder ?? b.sort_order ?? cur.sort_order, cur.sort_order),
    is_active: toBoolInt(b.isActive ?? b.is_active, cur.is_active),
  };

  await pool.query('UPDATE hero_slides SET ? WHERE id = ?', [fields, id]);
  const [rows] = await pool.query('SELECT * FROM hero_slides WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Hero slide updated', data: mapHeroSlide(rows[0]) });
});

const deleteHeroSlide = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM hero_slides WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Hero slide not found', 404));
  return sendSuccess(res, { message: 'Hero slide deleted', data: { id } });
});

const listRevealSlides = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM home_reveal_slides ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Reveal slides fetched', data: rows.map(mapRevealSlide) });
});

const createRevealSlide = asyncHandler(async (req, res) => {
  const b = req.body;
  const slideKey = cleanSlug(b.slideKey ?? b.slide_key ?? b.label ?? `reveal-${Date.now()}`);
  const [result] = await pool.query(
    `INSERT INTO home_reveal_slides (slide_key, slide_index, label, title, caption, image_path, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      slideKey,
      cleanText(b.index ?? b.slideIndex ?? b.slide_index ?? '01', 20),
      cleanText(b.label, 100),
      cleanText(b.title, 200),
      cleanText(b.caption, 2000),
      cleanText(b.image ?? b.imagePath ?? b.image_path, 500),
      toPositiveInt(b.sortOrder ?? b.sort_order, 0),
      toBoolInt(b.isActive ?? b.is_active, 1),
    ],
  );
  const [rows] = await pool.query('SELECT * FROM home_reveal_slides WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Reveal slide created', data: mapRevealSlide(rows[0]) });
});

const updateRevealSlide = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM home_reveal_slides WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Reveal slide not found', 404));
  const cur = existing[0];
  const b = req.body;

  const fields = {
    slide_key: cleanSlug(b.slideKey ?? b.slide_key ?? cur.slide_key) || cur.slide_key,
    slide_index: cleanText(b.index ?? b.slideIndex ?? b.slide_index ?? cur.slide_index, 20),
    label: cleanText(b.label ?? cur.label, 100),
    title: cleanText(b.title ?? cur.title, 200),
    caption: cleanText(b.caption ?? cur.caption, 2000),
    image_path: cleanText(b.image ?? b.imagePath ?? b.image_path ?? cur.image_path, 500),
    sort_order: toPositiveInt(b.sortOrder ?? b.sort_order ?? cur.sort_order, cur.sort_order),
    is_active: toBoolInt(b.isActive ?? b.is_active, cur.is_active),
  };

  await pool.query('UPDATE home_reveal_slides SET ? WHERE id = ?', [fields, id]);
  const [rows] = await pool.query('SELECT * FROM home_reveal_slides WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Reveal slide updated', data: mapRevealSlide(rows[0]) });
});

const deleteRevealSlide = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM home_reveal_slides WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Reveal slide not found', 404));
  return sendSuccess(res, { message: 'Reveal slide deleted', data: { id } });
});

const listHowItWorks = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM how_it_works_steps ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'How It Works steps fetched', data: rows.map(mapHowItWorksStep) });
});

const createHowItWorks = asyncHandler(async (req, res) => {
  const b = req.body;
  const [result] = await pool.query(
    `INSERT INTO how_it_works_steps (step_number, icon_key, title, description, duration_ms, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      cleanText(b.step ?? b.stepNumber ?? b.step_number, 20),
      cleanText(b.icon ?? b.iconKey ?? b.icon_key ?? 'contract', 60),
      cleanText(b.title, 150),
      cleanText(b.desc ?? b.description, 2000),
      toPositiveInt(b.duration ?? b.durationMs ?? b.duration_ms, 900),
      toPositiveInt(b.sortOrder ?? b.sort_order, 0),
      toBoolInt(b.isActive ?? b.is_active, 1),
    ],
  );
  const [rows] = await pool.query('SELECT * FROM how_it_works_steps WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'How It Works step created', data: mapHowItWorksStep(rows[0]) });
});

const updateHowItWorks = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM how_it_works_steps WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('How It Works step not found', 404));
  const cur = existing[0];
  const b = req.body;

  const fields = {
    step_number: cleanText(b.step ?? b.stepNumber ?? b.step_number ?? cur.step_number, 20),
    icon_key: cleanText(b.icon ?? b.iconKey ?? b.icon_key ?? cur.icon_key, 60),
    title: cleanText(b.title ?? cur.title, 150),
    description: cleanText(b.desc ?? b.description ?? cur.description, 2000),
    duration_ms: toPositiveInt(b.duration ?? b.durationMs ?? b.duration_ms ?? cur.duration_ms, cur.duration_ms),
    sort_order: toPositiveInt(b.sortOrder ?? b.sort_order ?? cur.sort_order, cur.sort_order),
    is_active: toBoolInt(b.isActive ?? b.is_active, cur.is_active),
  };

  await pool.query('UPDATE how_it_works_steps SET ? WHERE id = ?', [fields, id]);
  const [rows] = await pool.query('SELECT * FROM how_it_works_steps WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'How It Works step updated', data: mapHowItWorksStep(rows[0]) });
});

const deleteHowItWorks = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM how_it_works_steps WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('How It Works step not found', 404));
  return sendSuccess(res, { message: 'How It Works step deleted', data: { id } });
});

const listWhyChooseUs = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM why_choose_us_items ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Why Choose Us items fetched', data: rows.map(mapWhyChooseUsItem) });
});

const createWhyChooseUs = asyncHandler(async (req, res) => {
  const b = req.body;
  const itemKey = cleanSlug(b.itemKey ?? b.item_key ?? b.title ?? `why-${Date.now()}`);
  const [result] = await pool.query(
    `INSERT INTO why_choose_us_items (item_key, icon_key, title, description, duration_ms, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      itemKey,
      cleanText(b.icon ?? b.iconKey ?? b.icon_key ?? 'document', 60),
      cleanText(b.title, 180),
      cleanText(b.description, 2000),
      toPositiveInt(b.duration ?? b.durationMs ?? b.duration_ms, 900),
      toPositiveInt(b.sortOrder ?? b.sort_order, 0),
      toBoolInt(b.isActive ?? b.is_active, 1),
    ],
  );
  const [rows] = await pool.query('SELECT * FROM why_choose_us_items WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Why Choose Us item created', data: mapWhyChooseUsItem(rows[0]) });
});

const updateWhyChooseUs = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM why_choose_us_items WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Why Choose Us item not found', 404));
  const cur = existing[0];
  const b = req.body;

  const fields = {
    item_key: cleanSlug(b.itemKey ?? b.item_key ?? cur.item_key) || cur.item_key,
    icon_key: cleanText(b.icon ?? b.iconKey ?? b.icon_key ?? cur.icon_key, 60),
    title: cleanText(b.title ?? cur.title, 180),
    description: cleanText(b.description ?? cur.description, 2000),
    duration_ms: toPositiveInt(b.duration ?? b.durationMs ?? b.duration_ms ?? cur.duration_ms, cur.duration_ms),
    sort_order: toPositiveInt(b.sortOrder ?? b.sort_order ?? cur.sort_order, cur.sort_order),
    is_active: toBoolInt(b.isActive ?? b.is_active, cur.is_active),
  };

  await pool.query('UPDATE why_choose_us_items SET ? WHERE id = ?', [fields, id]);
  const [rows] = await pool.query('SELECT * FROM why_choose_us_items WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Why Choose Us item updated', data: mapWhyChooseUsItem(rows[0]) });
});

const deleteWhyChooseUs = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM why_choose_us_items WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Why Choose Us item not found', 404));
  return sendSuccess(res, { message: 'Why Choose Us item deleted', data: { id } });
});

module.exports = {
  getHomeContent,
  updateHomeContent,
  listHeroSlides,
  createHeroSlide,
  updateHeroSlide,
  deleteHeroSlide,
  listRevealSlides,
  createRevealSlide,
  updateRevealSlide,
  deleteRevealSlide,
  listHowItWorks,
  createHowItWorks,
  updateHowItWorks,
  deleteHowItWorks,
  listWhyChooseUs,
  createWhyChooseUs,
  updateWhyChooseUs,
  deleteWhyChooseUs,
};
