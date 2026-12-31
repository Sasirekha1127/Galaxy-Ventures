const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const getDashboardSummary = asyncHandler(async (req, res) => {
  const [
    [svcCounts],
    [blogCounts],
    [tmCounts],
    [mediaCounts],
    [contactStats],
    [quoteStats],
    [nriStats],
    [partnerStats],
    [recentContacts],
    [recentQuotes],
  ] = await Promise.all([
    pool.query('SELECT COUNT(*) AS total, SUM(is_active = 1) AS active FROM services'),
    pool.query('SELECT COUNT(*) AS total, SUM(is_active = 1) AS published FROM blogs'),
    pool.query('SELECT COUNT(*) AS total, SUM(is_active = 1) AS active FROM testimonials'),
    pool.query('SELECT COUNT(*) AS total, COALESCE(SUM(file_size), 0) AS total_bytes FROM media_files'),
    pool.query(
      `SELECT COUNT(*) AS total,
              SUM(status = 'new') AS new_count,
              SUM(status = 'in_review') AS in_review_count,
              SUM(status = 'resolved') AS resolved_count
       FROM contact_enquiries`,
    ),
    pool.query(
      `SELECT COUNT(*) AS total,
              SUM(status = 'new') AS new_count,
              SUM(status = 'contacted') AS contacted_count,
              SUM(status = 'quoted') AS quoted_count,
              SUM(status = 'closed') AS closed_count
       FROM quote_enquiries`,
    ),
    pool.query(
      `SELECT COUNT(*) AS total,
              SUM(status = 'new') AS new_count,
              SUM(status = 'contacted') AS contacted_count,
              SUM(status = 'in_progress') AS in_progress_count,
              SUM(status = 'completed') AS completed_count
       FROM nri_enquiries`,
    ),
    pool.query(
      `SELECT COUNT(*) AS total,
              SUM(status = 'new') AS new_count,
              SUM(status = 'in_progress') AS in_progress_count,
              SUM(status = 'partnered') AS partnered_count
       FROM partner_enquiries`,
    ),
    pool.query(
      'SELECT id, name, phone, email, service_name, status, created_at FROM contact_enquiries ORDER BY created_at DESC LIMIT 5',
    ),
    pool.query(
      'SELECT id, name, phone, email, service_name, district, city, status, created_at FROM quote_enquiries ORDER BY created_at DESC LIMIT 5',
    ),
  ]);

  return sendSuccess(res, {
    message: 'Dashboard summary fetched',
    data: {
      counts: {
        services: { total: Number(svcCounts[0].total), active: Number(svcCounts[0].active || 0) },
        blogs: { total: Number(blogCounts[0].total), published: Number(blogCounts[0].published || 0) },
        testimonials: { total: Number(tmCounts[0].total), active: Number(tmCounts[0].active || 0) },
        media: { total: Number(mediaCounts[0].total), totalBytes: Number(mediaCounts[0].total_bytes || 0) },
        contactEnquiries: {
          total: Number(contactStats[0].total),
          new: Number(contactStats[0].new_count || 0),
          inReview: Number(contactStats[0].in_review_count || 0),
          resolved: Number(contactStats[0].resolved_count || 0),
        },
        quoteEnquiries: {
          total: Number(quoteStats[0].total),
          new: Number(quoteStats[0].new_count || 0),
          contacted: Number(quoteStats[0].contacted_count || 0),
          quoted: Number(quoteStats[0].quoted_count || 0),
          closed: Number(quoteStats[0].closed_count || 0),
        },
        nriEnquiries: {
          total: Number(nriStats[0].total),
          new: Number(nriStats[0].new_count || 0),
          contacted: Number(nriStats[0].contacted_count || 0),
          inProgress: Number(nriStats[0].in_progress_count || 0),
          completed: Number(nriStats[0].completed_count || 0),
        },
        partnerEnquiries: {
          total: Number(partnerStats[0].total),
          new: Number(partnerStats[0].new_count || 0),
          inProgress: Number(partnerStats[0].in_progress_count || 0),
          partnered: Number(partnerStats[0].partnered_count || 0),
        },
      },
      recentContactEnquiries: recentContacts,
      recentQuoteEnquiries: recentQuotes,
    },
  });
});

module.exports = {
  getDashboardSummary,
};
