const { pool } = require('../config/db');
const { mapAboutContent, mapMissionPillar, mapWorkStep } = require('../utils/contentMappers');
const { cleanSlug, cleanText, toBoolInt, toPositiveInt } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const getAboutContent = asyncHandler(async (req, res, next) => {
  const [rows] = await pool.query('SELECT * FROM about_page_content ORDER BY id ASC LIMIT 1');
  if (!rows[0]) return next(new AppError('About page content record not found', 404));
  return sendSuccess(res, { message: 'About page content fetched', data: mapAboutContent(rows[0]) });
});

const updateAboutContent = asyncHandler(async (req, res, next) => {
  const [rows] = await pool.query('SELECT * FROM about_page_content ORDER BY id ASC LIMIT 1');
  if (!rows[0]) return next(new AppError('About page content record not found', 404));
  const cur = rows[0];
  const b = req.body;

  const highlightsRaw = b.storyHighlights ?? b.story_highlights;
  const pointsRaw = b.dedicatedPoints ?? b.dedicated_points;

  const fields = {
    hero_title: cleanText(b.heroTitle ?? b.hero_title ?? cur.hero_title, 150),
    hero_crumb: cleanText(b.heroCrumb ?? b.hero_crumb ?? cur.hero_crumb, 100),
    hero_bg_image:
      b.heroBgImage !== undefined || b.hero_bg_image !== undefined
        ? cleanText(b.heroBgImage ?? b.hero_bg_image, 500) || null
        : cur.hero_bg_image,
    story_label: cleanText(b.storyLabel ?? b.story_label ?? cur.story_label, 150),
    story_heading: cleanText(b.storyHeading ?? b.story_heading ?? cur.story_heading, 255),
    story_description: cleanText(b.storyDescription ?? b.story_description ?? cur.story_description, 4000),
    story_image_1: cleanText(b.storyImage1 ?? b.story_image_1 ?? cur.story_image_1, 500),
    story_image_2: cleanText(b.storyImage2 ?? b.story_image_2 ?? cur.story_image_2, 500),
    story_caption: cleanText(b.storyCaption ?? b.story_caption ?? cur.story_caption, 255),
    story_highlights:
      highlightsRaw !== undefined
        ? JSON.stringify(
            Array.isArray(highlightsRaw)
              ? highlightsRaw
                  .map((h) => ({
                    title: cleanText(h?.title, 150),
                    text: cleanText(h?.text, 1000),
                  }))
                  .filter((h) => h.title || h.text)
              : [],
          )
        : cur.story_highlights,
    vision_section_label: cleanText(
      b.visionSectionLabel ?? b.vision_section_label ?? cur.vision_section_label,
      150,
    ),
    vision_section_title: cleanText(
      b.visionSectionTitle ?? b.vision_section_title ?? cur.vision_section_title,
      255,
    ),
    approach_label: cleanText(b.approachLabel ?? b.approach_label ?? cur.approach_label, 150),
    approach_title: cleanText(b.approachTitle ?? b.approach_title ?? cur.approach_title, 255),
    dedicated_label: cleanText(b.dedicatedLabel ?? b.dedicated_label ?? cur.dedicated_label, 150),
    dedicated_title: cleanText(b.dedicatedTitle ?? b.dedicated_title ?? cur.dedicated_title, 255),
    dedicated_lead: cleanText(b.dedicatedLead ?? b.dedicated_lead ?? cur.dedicated_lead, 4000),
    dedicated_image: cleanText(b.dedicatedImage ?? b.dedicated_image ?? cur.dedicated_image, 500),
    dedicated_points:
      pointsRaw !== undefined
        ? JSON.stringify(Array.isArray(pointsRaw) ? pointsRaw.map((p) => cleanText(p, 500)).filter(Boolean) : [])
        : cur.dedicated_points,
    why_label:
      b.whyLabel !== undefined || b.why_label !== undefined
        ? cleanText(b.whyLabel ?? b.why_label, 150) || null
        : cur.why_label,
    why_title:
      b.whyTitle !== undefined || b.why_title !== undefined
        ? cleanText(b.whyTitle ?? b.why_title, 255) || null
        : cur.why_title,
  };

  await pool.query('UPDATE about_page_content SET ? WHERE id = ?', [fields, cur.id]);
  const [updated] = await pool.query('SELECT * FROM about_page_content WHERE id = ? LIMIT 1', [cur.id]);
  return sendSuccess(res, { message: 'About page content updated', data: mapAboutContent(updated[0]) });
});

const listMissionPillars = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM about_mission_pillars ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Mission pillars fetched', data: rows.map(mapMissionPillar) });
});

const createMissionPillar = asyncHandler(async (req, res) => {
  const b = req.body;
  const pillarKey = cleanSlug(b.pillarKey ?? b.pillar_key ?? b.tag ?? `pillar-${Date.now()}`);
  const points = Array.isArray(b.points) ? b.points.map((p) => cleanText(p, 500)).filter(Boolean) : null;

  const [result] = await pool.query(
    `INSERT INTO about_mission_pillars (pillar_key, tag, title, description, points, icon_class, is_featured, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      pillarKey,
      cleanText(b.tag, 100),
      cleanText(b.title, 200),
      b.text !== undefined || b.description !== undefined ? cleanText(b.text ?? b.description, 2000) || null : null,
      points ? JSON.stringify(points) : null,
      cleanText(b.icon ?? b.iconClass ?? b.icon_class ?? 'fa-compass', 80),
      toBoolInt(b.featured ?? b.isFeatured ?? b.is_featured, 0),
      toPositiveInt(b.sortOrder ?? b.sort_order, 0),
      toBoolInt(b.isActive ?? b.is_active, 1),
    ],
  );
  const [rows] = await pool.query('SELECT * FROM about_mission_pillars WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Mission pillar created', data: mapMissionPillar(rows[0]) });
});

const updateMissionPillar = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM about_mission_pillars WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Mission pillar not found', 404));
  const cur = existing[0];
  const b = req.body;

  const pointsJson =
    b.points !== undefined
      ? b.points === null
        ? null
        : JSON.stringify(Array.isArray(b.points) ? b.points.map((p) => cleanText(p, 500)).filter(Boolean) : [])
      : cur.points;

  const fields = {
    pillar_key: cleanSlug(b.pillarKey ?? b.pillar_key ?? cur.pillar_key) || cur.pillar_key,
    tag: cleanText(b.tag ?? cur.tag, 100),
    title: cleanText(b.title ?? cur.title, 200),
    description:
      b.text !== undefined || b.description !== undefined
        ? cleanText(b.text ?? b.description, 2000) || null
        : cur.description,
    points: pointsJson,
    icon_class: cleanText(b.icon ?? b.iconClass ?? b.icon_class ?? cur.icon_class, 80),
    is_featured: toBoolInt(b.featured ?? b.isFeatured ?? b.is_featured, cur.is_featured),
    sort_order: toPositiveInt(b.sortOrder ?? b.sort_order ?? cur.sort_order, cur.sort_order),
    is_active: toBoolInt(b.isActive ?? b.is_active, cur.is_active),
  };

  await pool.query('UPDATE about_mission_pillars SET ? WHERE id = ?', [fields, id]);
  const [rows] = await pool.query('SELECT * FROM about_mission_pillars WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Mission pillar updated', data: mapMissionPillar(rows[0]) });
});

const deleteMissionPillar = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM about_mission_pillars WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Mission pillar not found', 404));
  return sendSuccess(res, { message: 'Mission pillar deleted', data: { id } });
});

const listWorkSteps = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM about_work_steps ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'About work steps fetched', data: rows.map(mapWorkStep) });
});

const createWorkStep = asyncHandler(async (req, res) => {
  const b = req.body;
  const [result] = await pool.query(
    `INSERT INTO about_work_steps (step_number, eyebrow, title, description, image_path, duration_ms, sort_order, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      cleanText(b.step ?? b.stepNumber ?? b.step_number, 20),
      cleanText(b.eyebrow, 120),
      cleanText(b.title, 200),
      cleanText(b.text ?? b.description, 2000),
      cleanText(b.image ?? b.imagePath ?? b.image_path, 500),
      toPositiveInt(b.duration ?? b.durationMs ?? b.duration_ms, 1000),
      toPositiveInt(b.sortOrder ?? b.sort_order, 0),
      toBoolInt(b.isActive ?? b.is_active, 1),
    ],
  );
  const [rows] = await pool.query('SELECT * FROM about_work_steps WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'About work step created', data: mapWorkStep(rows[0]) });
});

const updateWorkStep = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM about_work_steps WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('About work step not found', 404));
  const cur = existing[0];
  const b = req.body;

  const fields = {
    step_number: cleanText(b.step ?? b.stepNumber ?? b.step_number ?? cur.step_number, 20),
    eyebrow: cleanText(b.eyebrow ?? cur.eyebrow, 120),
    title: cleanText(b.title ?? cur.title, 200),
    description: cleanText(b.text ?? b.description ?? cur.description, 2000),
    image_path: cleanText(b.image ?? b.imagePath ?? b.image_path ?? cur.image_path, 500),
    duration_ms: toPositiveInt(b.duration ?? b.durationMs ?? b.duration_ms ?? cur.duration_ms, cur.duration_ms),
    sort_order: toPositiveInt(b.sortOrder ?? b.sort_order ?? cur.sort_order, cur.sort_order),
    is_active: toBoolInt(b.isActive ?? b.is_active, cur.is_active),
  };

  await pool.query('UPDATE about_work_steps SET ? WHERE id = ?', [fields, id]);
  const [rows] = await pool.query('SELECT * FROM about_work_steps WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'About work step updated', data: mapWorkStep(rows[0]) });
});

const deleteWorkStep = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM about_work_steps WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('About work step not found', 404));
  return sendSuccess(res, { message: 'About work step deleted', data: { id } });
});

module.exports = {
  getAboutContent,
  updateAboutContent,
  listMissionPillars,
  createMissionPillar,
  updateMissionPillar,
  deleteMissionPillar,
  listWorkSteps,
  createWorkStep,
  updateWorkStep,
  deleteWorkStep,
};
