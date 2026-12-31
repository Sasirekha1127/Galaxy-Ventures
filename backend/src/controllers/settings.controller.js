const { pool, withTransaction } = require('../config/db');
const { mapWebsiteSettings } = require('../utils/contentMappers');
const { cleanText, toBoolInt, toPositiveInt } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const getSettings = asyncHandler(async (req, res, next) => {
  const [rows] = await pool.query('SELECT * FROM website_settings ORDER BY id ASC LIMIT 1');
  if (!rows[0]) return next(new AppError('Website settings record not found', 404));
  return sendSuccess(res, { message: 'Website settings fetched', data: mapWebsiteSettings(rows[0]) });
});

const updateSettings = asyncHandler(async (req, res, next) => {
  const [rows] = await pool.query('SELECT * FROM website_settings ORDER BY id ASC LIMIT 1');
  if (!rows[0]) return next(new AppError('Website settings record not found', 404));
  const cur = rows[0];
  const b = req.body;

  const citiesRaw = b.enquiryCities ?? b.enquiry_cities;
  const enquiryCitiesJson =
    citiesRaw !== undefined
      ? JSON.stringify(
          Array.isArray(citiesRaw) ? citiesRaw.map((c) => cleanText(c, 120)).filter(Boolean) : [],
        )
      : cur.enquiry_cities;

  const fields = {
    site_name: cleanText(b.siteName ?? b.site_name ?? cur.site_name, 150),
    tagline: cleanText(b.tagline ?? cur.tagline, 255),
    header_cta_text: cleanText(b.headerCtaText ?? b.header_cta_text ?? cur.header_cta_text, 80),
    header_follow_label: cleanText(b.headerFollowLabel ?? b.header_follow_label ?? cur.header_follow_label, 80),
    location: cleanText(b.location ?? cur.location, 255),
    email: cleanText(b.email ?? cur.email, 191),
    phone: cleanText(b.phone ?? cur.phone, 60),
    phone_href: cleanText(b.phoneHref ?? b.phone_href ?? cur.phone_href, 100),
    whatsapp_href: cleanText(b.whatsappHref ?? b.whatsapp_href ?? cur.whatsapp_href, 255),
    whatsapp_tooltip: cleanText(b.whatsappTooltip ?? b.whatsapp_tooltip ?? cur.whatsapp_tooltip, 80),
    phone_tooltip: cleanText(b.phoneTooltip ?? b.phone_tooltip ?? cur.phone_tooltip, 80),
    show_floating_contact: toBoolInt(b.showFloatingContact ?? b.show_floating_contact, cur.show_floating_contact),
    hours_primary: cleanText(b.hoursPrimary ?? b.hours_primary ?? cur.hours_primary, 150),
    hours_secondary: cleanText(b.hoursSecondary ?? b.hours_secondary ?? cur.hours_secondary, 150),
    map_embed_url: cleanText(b.mapUrl ?? b.map_embed_url ?? cur.map_embed_url, 2000),
    enquiry_cities: enquiryCitiesJson,
    default_district: cleanText(b.defaultDistrict ?? b.default_district ?? cur.default_district, 120),
    cta_heading: cleanText(b.ctaHeading ?? b.cta_heading ?? cur.cta_heading, 255),
    cta_description: cleanText(b.ctaDescription ?? b.cta_description ?? cur.cta_description, 2000),
    cta_button_text: cleanText(b.ctaButtonText ?? b.cta_button_text ?? cur.cta_button_text, 80),
    cta_bg_image: cleanText(b.ctaBgImage ?? b.cta_bg_image ?? cur.cta_bg_image, 500),
    show_consultation_cta: toBoolInt(b.showConsultationCta ?? b.show_consultation_cta, cur.show_consultation_cta),
    page_hero_bg_image: cleanText(b.pageHeroBgImage ?? b.page_hero_bg_image ?? cur.page_hero_bg_image, 500),
    popup_banner_image: cleanText(b.popupBannerImage ?? b.popup_banner_image ?? cur.popup_banner_image, 500),
    enquiry_default_image: cleanText(
      b.enquiryDefaultImage ?? b.enquiry_default_image ?? cur.enquiry_default_image,
      500,
    ),
    popup_enabled: toBoolInt(b.popupEnabled ?? b.popup_enabled, cur.popup_enabled),
    popup_brand_line_1: cleanText(b.popupBrandLine1 ?? b.popup_brand_line_1 ?? cur.popup_brand_line_1, 80),
    popup_brand_line_2: cleanText(b.popupBrandLine2 ?? b.popup_brand_line_2 ?? cur.popup_brand_line_2, 80),
    popup_quick_tag: cleanText(b.popupQuickTag ?? b.popup_quick_tag ?? cur.popup_quick_tag, 80),
    popup_badge: cleanText(b.popupBadge ?? b.popup_badge ?? cur.popup_badge, 200),
    popup_heading: cleanText(b.popupHeading ?? b.popup_heading ?? cur.popup_heading, 200),
    popup_subheading: cleanText(b.popupSubheading ?? b.popup_subheading ?? cur.popup_subheading, 2000),
    popup_primary_label: cleanText(b.popupPrimaryLabel ?? b.popup_primary_label ?? cur.popup_primary_label, 200),
    popup_cta_heading: cleanText(b.popupCtaHeading ?? b.popup_cta_heading ?? cur.popup_cta_heading, 200),
    popup_cta_description: cleanText(
      b.popupCtaDescription ?? b.popup_cta_description ?? cur.popup_cta_description,
      255,
    ),
    popup_delay_ms: toPositiveInt(b.popupDelayMs ?? b.popup_delay_ms ?? cur.popup_delay_ms, 10000),
    popup_enquire_btn_text: cleanText(
      b.popupEnquireBtnText ?? b.popup_enquire_btn_text ?? cur.popup_enquire_btn_text,
      80,
    ),
    popup_explore_btn_text: cleanText(
      b.popupExploreBtnText ?? b.popup_explore_btn_text ?? cur.popup_explore_btn_text,
      80,
    ),
    service_card_btn_text: cleanText(
      b.serviceCardBtnText ?? b.service_card_btn_text ?? cur.service_card_btn_text,
      80,
    ),
    footer_about_text: cleanText(b.footerAboutText ?? b.footer_about_text ?? cur.footer_about_text, 2000),
    footer_quick_title: cleanText(b.footerQuickTitle ?? b.footer_quick_title ?? cur.footer_quick_title, 120),
    footer_services_title: cleanText(
      b.footerServicesTitle ?? b.footer_services_title ?? cur.footer_services_title,
      120,
    ),
    footer_contact_title: cleanText(b.footerContactTitle ?? b.footer_contact_title ?? cur.footer_contact_title, 120),
    copyright_text: cleanText(b.copyrightText ?? b.copyright_text ?? cur.copyright_text, 255),
    footer_developed_prefix: cleanText(
      b.footerDevelopedPrefix ?? b.footer_developed_prefix ?? cur.footer_developed_prefix,
      80,
    ),
    developer_credit: cleanText(b.developerCredit ?? b.developer_credit ?? cur.developer_credit, 255),
  };

  await pool.query('UPDATE website_settings SET ? WHERE id = ?', [fields, cur.id]);
  const [updated] = await pool.query('SELECT * FROM website_settings WHERE id = ? LIMIT 1', [cur.id]);
  return sendSuccess(res, { message: 'Website settings updated', data: mapWebsiteSettings(updated[0]) });
});

const listNavigation = asyncHandler(async (req, res) => {
  const location = cleanText(req.query.location, 30);
  const conditions = [];
  const params = [];

  if (location && location !== 'all') {
    conditions.push('location = ?');
    params.push(location);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.query(
    `SELECT * FROM navigation_links ${whereSql} ORDER BY location ASC, sort_order ASC, id ASC`,
    params,
  );
  return sendSuccess(res, { message: 'Navigation links fetched', data: rows });
});

const createNavigation = asyncHandler(async (req, res) => {
  const location = cleanText(req.body.location, 30);
  const label = cleanText(req.body.label, 120);
  const url = cleanText(req.body.url, 255);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order, 0);
  const isActive = toBoolInt(req.body.isActive ?? req.body.is_active, 1);

  const [result] = await pool.query(
    'INSERT INTO navigation_links (location, label, url, sort_order, is_active) VALUES (?, ?, ?, ?, ?)',
    [location, label, url, sortOrder, isActive],
  );
  const [rows] = await pool.query('SELECT * FROM navigation_links WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Navigation link created', data: rows[0] });
});

const updateNavigation = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM navigation_links WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Navigation link not found', 404));
  const cur = existing[0];

  const location = cleanText(req.body.location ?? cur.location, 30);
  const label = cleanText(req.body.label ?? cur.label, 120);
  const url = cleanText(req.body.url ?? cur.url, 255);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order ?? cur.sort_order, cur.sort_order);
  const isActive = toBoolInt(req.body.isActive ?? req.body.is_active, cur.is_active);

  await pool.query(
    'UPDATE navigation_links SET location = ?, label = ?, url = ?, sort_order = ?, is_active = ? WHERE id = ?',
    [location, label, url, sortOrder, isActive, id],
  );
  const [rows] = await pool.query('SELECT * FROM navigation_links WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Navigation link updated', data: rows[0] });
});

const reorderNavigation = asyncHandler(async (req, res, next) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  if (items.length === 0) return next(new AppError('items array is required', 400));

  await withTransaction(async (conn) => {
    for (const item of items) {
      const id = Number(item.id);
      const sortOrder = toPositiveInt(item.sortOrder ?? item.sort_order, 0);
      if (Number.isInteger(id) && id > 0) {
        await conn.query('UPDATE navigation_links SET sort_order = ? WHERE id = ?', [sortOrder, id]);
      }
    }
  });

  const [rows] = await pool.query('SELECT * FROM navigation_links ORDER BY location ASC, sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Navigation links reordered', data: rows });
});

const deleteNavigation = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM navigation_links WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Navigation link not found', 404));
  return sendSuccess(res, { message: 'Navigation link deleted', data: { id } });
});

const listSocials = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM social_links ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Social links fetched', data: rows });
});

const createSocial = asyncHandler(async (req, res) => {
  const platform = cleanText(req.body.platform, 80);
  const iconClass = cleanText(req.body.iconClass ?? req.body.icon_class, 80);
  const url = cleanText(req.body.url, 500);
  const scope = cleanText(req.body.scope || 'both', 20);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order, 0);
  const isActive = toBoolInt(req.body.isActive ?? req.body.is_active, 1);

  const [result] = await pool.query(
    'INSERT INTO social_links (platform, icon_class, url, scope, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)',
    [platform, iconClass, url, scope, sortOrder, isActive],
  );
  const [rows] = await pool.query('SELECT * FROM social_links WHERE id = ? LIMIT 1', [result.insertId]);
  return sendSuccess(res, { statusCode: 201, message: 'Social link created', data: rows[0] });
});

const updateSocial = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [existing] = await pool.query('SELECT * FROM social_links WHERE id = ? LIMIT 1', [id]);
  if (!existing[0]) return next(new AppError('Social link not found', 404));
  const cur = existing[0];

  const platform = cleanText(req.body.platform ?? cur.platform, 80);
  const iconClass = cleanText(req.body.iconClass ?? req.body.icon_class ?? cur.icon_class, 80);
  const url = cleanText(req.body.url ?? cur.url, 500);
  const scope = cleanText(req.body.scope ?? cur.scope, 20);
  const sortOrder = toPositiveInt(req.body.sortOrder ?? req.body.sort_order ?? cur.sort_order, cur.sort_order);
  const isActive = toBoolInt(req.body.isActive ?? req.body.is_active, cur.is_active);

  await pool.query(
    'UPDATE social_links SET platform = ?, icon_class = ?, url = ?, scope = ?, sort_order = ?, is_active = ? WHERE id = ?',
    [platform, iconClass, url, scope, sortOrder, isActive, id],
  );
  const [rows] = await pool.query('SELECT * FROM social_links WHERE id = ? LIMIT 1', [id]);
  return sendSuccess(res, { message: 'Social link updated', data: rows[0] });
});

const deleteSocial = asyncHandler(async (req, res, next) => {
  const id = Number(req.params.id);
  const [result] = await pool.query('DELETE FROM social_links WHERE id = ?', [id]);
  if (result.affectedRows === 0) return next(new AppError('Social link not found', 404));
  return sendSuccess(res, { message: 'Social link deleted', data: { id } });
});

module.exports = {
  getSettings,
  updateSettings,
  listNavigation,
  createNavigation,
  updateNavigation,
  reorderNavigation,
  deleteNavigation,
  listSocials,
  createSocial,
  updateSocial,
  deleteSocial,
};
