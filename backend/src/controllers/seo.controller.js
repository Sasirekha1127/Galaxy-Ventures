const env = require('../config/env');
const { pool } = require('../config/db');
const { cleanText } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

function formatSeo(row) {
  return {
    id: row.id,
    routeKey: row.route_key,
    pageLabel: row.page_label,
    metaTitle: row.meta_title,
    metaDescription: row.meta_description || '',
    metaKeywords: row.meta_keywords || '',
    ogTitle: row.og_title || '',
    ogDescription: row.og_description || '',
    ogImage: row.og_image || '',
    canonicalUrl: row.canonical_url || '',
    robots: row.robots || 'index, follow',
    updatedAt: row.updated_at,
  };
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const getAllPublicSeo = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM seo_metadata ORDER BY id ASC');
  return sendSuccess(res, {
    message: 'SEO metadata fetched',
    data: rows.map(formatSeo),
  });
});

const getPublicSeoByKey = asyncHandler(async (req, res, next) => {
  const routeKey = cleanText(req.params.routeKey, 100).toLowerCase();
  const [rows] = await pool.query('SELECT * FROM seo_metadata WHERE route_key = ? LIMIT 1', [routeKey]);
  if (!rows[0]) {
    return next(new AppError('SEO metadata entry not found', 404));
  }
  return sendSuccess(res, {
    message: 'SEO metadata fetched',
    data: formatSeo(rows[0]),
  });
});

const listAdminSeo = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM seo_metadata ORDER BY id ASC');
  return sendSuccess(res, {
    message: 'SEO metadata fetched',
    data: rows.map(formatSeo),
  });
});

const upsertSeoByKey = asyncHandler(async (req, res, next) => {
  const routeKey = cleanText(req.params.routeKey || req.body.routeKey, 100).toLowerCase();
  if (!routeKey) {
    return next(new AppError('routeKey is required', 400));
  }

  const [existingRows] = await pool.query('SELECT * FROM seo_metadata WHERE route_key = ? LIMIT 1', [routeKey]);
  const current = existingRows[0];

  const pageLabel = cleanText(req.body.pageLabel ?? req.body.page_label ?? current?.page_label ?? routeKey, 120);
  const metaTitle = cleanText(req.body.metaTitle ?? req.body.meta_title ?? current?.meta_title, 255);
  const metaDescription = cleanText(req.body.metaDescription ?? req.body.meta_description ?? current?.meta_description, 2000);
  const metaKeywords = cleanText(req.body.metaKeywords ?? req.body.meta_keywords ?? current?.meta_keywords, 2000);
  const ogTitle = cleanText(req.body.ogTitle ?? req.body.og_title ?? current?.og_title, 255);
  const ogDescription = cleanText(req.body.ogDescription ?? req.body.og_description ?? current?.og_description, 2000);
  const ogImage = cleanText(req.body.ogImage ?? req.body.og_image ?? current?.og_image, 500);
  const canonicalUrl = cleanText(req.body.canonicalUrl ?? req.body.canonical_url ?? current?.canonical_url, 500);
  const robots = cleanText(req.body.robots ?? current?.robots ?? 'index, follow', 80) || 'index, follow';

  if (current) {
    await pool.query(
      `UPDATE seo_metadata
       SET page_label = ?, meta_title = ?, meta_description = ?, meta_keywords = ?,
           og_title = ?, og_description = ?, og_image = ?, canonical_url = ?, robots = ?
       WHERE id = ?`,
      [pageLabel, metaTitle, metaDescription, metaKeywords, ogTitle, ogDescription, ogImage, canonicalUrl, robots, current.id],
    );
  } else {
    await pool.query(
      `INSERT INTO seo_metadata
       (route_key, page_label, meta_title, meta_description, meta_keywords, og_title, og_description, og_image, canonical_url, robots)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [routeKey, pageLabel, metaTitle, metaDescription, metaKeywords, ogTitle, ogDescription, ogImage, canonicalUrl, robots],
    );
  }

  const [updated] = await pool.query('SELECT * FROM seo_metadata WHERE route_key = ? LIMIT 1', [routeKey]);
  return sendSuccess(res, {
    message: 'SEO metadata saved',
    data: formatSeo(updated[0]),
  });
});

const getSitemapXml = asyncHandler(async (req, res) => {
  const baseUrl = env.publicSiteUrl;
  const [[services], [blogs]] = await Promise.all([
    pool.query('SELECT slug, updated_at FROM services WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT slug, updated_at FROM blogs WHERE is_active = 1 ORDER BY sort_order ASC, id DESC'),
  ]);

  const staticPaths = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/about', changefreq: 'monthly', priority: '0.8' },
    { path: '/services', changefreq: 'weekly', priority: '0.9' },
    { path: '/nri-services', changefreq: 'weekly', priority: '0.9' },
    { path: '/gallery', changefreq: 'monthly', priority: '0.8' },
    { path: '/testimonials', changefreq: 'weekly', priority: '0.8' },
    { path: '/blogs', changefreq: 'weekly', priority: '0.8' },
    { path: '/contact', changefreq: 'monthly', priority: '0.8' },
  ];

  const urls = [];
  for (const item of staticPaths) {
    urls.push(
      `  <url>\n    <loc>${escapeXml(`${baseUrl}${item.path}`)}</loc>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`,
    );
  }

  for (const s of services) {
    const lastmod = s.updated_at ? new Date(s.updated_at).toISOString().split('T')[0] : undefined;
    urls.push(
      `  <url>\n    <loc>${escapeXml(`${baseUrl}/services/${s.slug}`)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n    <changefreq>monthly</changefreq>\n    <priority>0.85</priority>\n  </url>`,
    );
  }

  for (const b of blogs) {
    const lastmod = b.updated_at ? new Date(b.updated_at).toISOString().split('T')[0] : undefined;
    urls.push(
      `  <url>\n    <loc>${escapeXml(`${baseUrl}/blogs/${b.slug}`)}</loc>${lastmod ? `\n    <lastmod>${lastmod}</lastmod>` : ''}\n    <changefreq>monthly</changefreq>\n    <priority>0.75</priority>\n  </url>`,
    );
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  return res.status(200).send(xml);
});

const getRobotsTxt = asyncHandler(async (req, res) => {
  const sitemapUrl = `${env.publicSiteUrl}/sitemap.xml`;
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api/',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ];
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.status(200).send(lines.join('\n'));
});

module.exports = {
  getAllPublicSeo,
  getPublicSeoByKey,
  listAdminSeo,
  upsertSeoByKey,
  getSitemapXml,
  getRobotsTxt,
};
