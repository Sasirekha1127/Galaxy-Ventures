const { pool } = require('../config/db');

const IMAGE_REFERENCE_CHECKS = [
  {
    table: 'website_settings',
    columns: ['cta_bg_image', 'page_hero_bg_image', 'popup_banner_image', 'enquiry_default_image'],
  },
  {
    table: 'home_page_content',
    columns: ['about_image', 'services_bg_image', 'how_bg_image'],
  },
  {
    table: 'hero_slides',
    columns: ['background_image'],
  },
  {
    table: 'home_reveal_slides',
    columns: ['image_path'],
  },
  {
    table: 'about_page_content',
    columns: ['story_image_1', 'story_image_2', 'dedicated_image'],
  },
  {
    table: 'about_work_steps',
    columns: ['image_path'],
  },
  {
    table: 'services_overview_settings',
    columns: ['bg_image'],
  },
  {
    table: 'services',
    columns: ['image_path'],
  },
  {
    table: 'blogs',
    columns: ['image_path'],
  },
  {
    table: 'seo_metadata',
    columns: ['og_image'],
  },
  {
    table: 'projects',
    columns: ['cover_image'],
  },
  {
    table: 'project_gallery',
    columns: ['image_path'],
  },
  {
    table: 'gallery_items',
    columns: ['image_path'],
  },
  {
    table: 'brand_logos',
    columns: ['logo_path'],
  },
];

async function findMediaReferences(filePath) {
  const normalized = String(filePath || '').trim();
  if (!normalized) return [];

  const references = [];
  for (const entry of IMAGE_REFERENCE_CHECKS) {
    const whereClause = entry.columns.map((col) => `\`${col}\` = ?`).join(' OR ');
    const params = entry.columns.map(() => normalized);
    const [rows] = await pool.query(
      `SELECT COUNT(*) AS cnt FROM \`${entry.table}\` WHERE ${whereClause}`,
      params,
    );
    if (rows[0].cnt > 0) {
      references.push({ table: entry.table, count: Number(rows[0].cnt) });
    }
  }
  return references;
}

module.exports = {
  findMediaReferences,
};
