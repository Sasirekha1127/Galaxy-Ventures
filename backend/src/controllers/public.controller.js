const { pool, parseJsonField } = require('../config/db');
const {
  mapWebsiteSettings,
  mapHomeContent,
  mapAboutContent,
  mapHeroSlide,
  mapRevealSlide,
  mapHowItWorksStep,
  mapWhyChooseUsItem,
  mapTestimonial,
  mapMissionPillar,
  mapWorkStep,
  mapBlog,
  fetchServicesWithRelations,
} = require('../utils/contentMappers');
const { cleanText, parsePagination } = require('../utils/sanitize');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

async function getNavigationGrouped() {
  const [rows] = await pool.query(
    'SELECT id, location, label, url, sort_order FROM navigation_links WHERE is_active = 1 ORDER BY sort_order ASC, id ASC',
  );
  return {
    mainNav: rows
      .filter((r) => r.location === 'header')
      .map((r) => ({ id: r.id, label: r.label, to: r.url })),
    footerQuickLinks: rows
      .filter((r) => r.location === 'footer_quick')
      .map((r) => ({ id: r.id, label: r.label, to: r.url })),
    footerServiceLinks: rows
      .filter((r) => r.location === 'footer_service')
      .map((r) => ({ id: r.id, label: r.label, to: r.url })),
  };
}

async function getSocialsGrouped() {
  const [rows] = await pool.query(
    'SELECT id, platform, icon_class, url, scope, sort_order FROM social_links WHERE is_active = 1 ORDER BY sort_order ASC, id ASC',
  );
  const companySocials = rows
    .filter((r) => r.scope === 'company' || r.scope === 'both')
    .map((r) => ({ id: r.id, platform: r.platform, icon: r.icon_class, href: r.url }));
  const teamSocials = rows
    .filter((r) => r.scope === 'team' || r.scope === 'both')
    .map((r) => ({ id: r.id, platform: r.platform, icon: r.icon_class, href: r.url }));

  return { companySocials, teamSocials, all: rows };
}

const getBootstrap = asyncHandler(async (req, res) => {
  const [[wsRows], navigation, socials, [seoRows], [popupSvcs]] = await Promise.all([
    pool.query('SELECT * FROM website_settings ORDER BY id ASC LIMIT 1'),
    getNavigationGrouped(),
    getSocialsGrouped(),
    pool.query('SELECT * FROM seo_metadata ORDER BY id ASC'),
    pool.query(
      `SELECT slug, service_number, title, popup_summary, image_path
       FROM services
       WHERE is_active = 1 AND show_in_popup = 1
       ORDER BY sort_order ASC, id ASC`,
    ),
  ]);

  const seoByRoute = {};
  for (const row of seoRows) {
    seoByRoute[row.route_key] = {
      routeKey: row.route_key,
      pageLabel: row.page_label,
      metaTitle: row.meta_title,
      metaDescription: row.meta_description,
      metaKeywords: row.meta_keywords,
      ogTitle: row.og_title,
      ogDescription: row.og_description,
      ogImage: row.og_image,
      canonicalUrl: row.canonical_url,
      robots: row.robots,
    };
  }

  return sendSuccess(res, {
    message: 'Site bootstrap data fetched',
    data: {
      settings: mapWebsiteSettings(wsRows[0]),
      navigation,
      socials,
      popupServices: popupSvcs.map((s) => ({
        id: s.slug,
        number: s.service_number,
        title: s.title,
        summary: s.popup_summary,
        image: s.image_path,
      })),
      seo: seoByRoute,
    },
  });
});

const getSettings = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM website_settings ORDER BY id ASC LIMIT 1');
  return sendSuccess(res, {
    message: 'Website settings fetched',
    data: mapWebsiteSettings(rows[0]),
  });
});

const getNavigation = asyncHandler(async (req, res) => {
  const data = await getNavigationGrouped();
  return sendSuccess(res, {
    message: 'Navigation links fetched',
    data,
  });
});

const getSocials = asyncHandler(async (req, res) => {
  const data = await getSocialsGrouped();
  return sendSuccess(res, {
    message: 'Social links fetched',
    data,
  });
});

const getHomePage = asyncHandler(async (req, res) => {
  const [
    [homeRows],
    [heroRows],
    [revealRows],
    [howRows],
    [whyRows],
    [testimonialRows],
    allServices,
  ] = await Promise.all([
    pool.query('SELECT * FROM home_page_content ORDER BY id ASC LIMIT 1'),
    pool.query('SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT * FROM home_reveal_slides WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT * FROM how_it_works_steps WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT * FROM why_choose_us_items WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT * FROM testimonials WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
    fetchServicesWithRelations({ onlyActive: true }),
  ]);

  const testimonials = testimonialRows.map(mapTestimonial);
  const heroReviews = testimonials.filter((t) => t.showInHeroMarquee);
  const sliderServices = allServices.filter((s) => s.showInHomeSlider);

  return sendSuccess(res, {
    message: 'Home page content fetched',
    data: {
      content: mapHomeContent(homeRows[0]),
      heroSlides: heroRows.map(mapHeroSlide),
      revealSlides: revealRows.map(mapRevealSlide),
      howItWorksSteps: howRows.map(mapHowItWorksStep),
      whyChooseUs: whyRows.map(mapWhyChooseUsItem),
      testimonials,
      heroReviews,
      sliderServices,
    },
  });
});

const getHeroSlides = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Hero slides fetched', data: rows.map(mapHeroSlide) });
});

const getRevealSlides = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM home_reveal_slides WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Reveal slides fetched', data: rows.map(mapRevealSlide) });
});

const getHowItWorks = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM how_it_works_steps WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'How It Works steps fetched', data: rows.map(mapHowItWorksStep) });
});

const getWhyChooseUs = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM why_choose_us_items WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Why Choose Us items fetched', data: rows.map(mapWhyChooseUsItem) });
});

const getTestimonials = asyncHandler(async (req, res) => {
  const heroOnly = req.query.heroOnly === 'true';
  const sql = heroOnly
    ? 'SELECT * FROM testimonials WHERE is_active = 1 AND show_in_hero_marquee = 1 ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM testimonials WHERE is_active = 1 ORDER BY sort_order ASC, id ASC';
  const [rows] = await pool.query(sql);
  return sendSuccess(res, { message: 'Testimonials fetched', data: rows.map(mapTestimonial) });
});

const getAboutPage = asyncHandler(async (req, res) => {
  const [[aboutRows], [homeRows], [pillarRows], [workRows], [whyRows]] = await Promise.all([
    pool.query('SELECT * FROM about_page_content ORDER BY id ASC LIMIT 1'),
    pool.query('SELECT why_label, why_title FROM home_page_content ORDER BY id ASC LIMIT 1'),
    pool.query('SELECT * FROM about_mission_pillars WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT * FROM about_work_steps WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
    pool.query('SELECT * FROM why_choose_us_items WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'),
  ]);

  const aboutRow = aboutRows[0];
  const homeHead = homeRows[0] || {};
  return sendSuccess(res, {
    message: 'About page content fetched',
    data: {
      content: mapAboutContent(aboutRow),
      missionPillars: pillarRows.map(mapMissionPillar),
      workSteps: workRows.map(mapWorkStep),
      whyChooseUs: whyRows.map(mapWhyChooseUsItem),
      whySection: {
        label: aboutRow?.why_label || homeHead.why_label || '',
        title: aboutRow?.why_title || homeHead.why_title || '',
      },
    },
  });
});

const getMissionPillars = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM about_mission_pillars WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Mission pillars fetched', data: rows.map(mapMissionPillar) });
});

const getWorkSteps = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM about_work_steps WHERE is_active = 1 ORDER BY sort_order ASC, id ASC');
  return sendSuccess(res, { message: 'Work steps fetched', data: rows.map(mapWorkStep) });
});

const getServicesOverview = asyncHandler(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM services_overview_settings ORDER BY id ASC LIMIT 1');
  const row = rows[0] || null;
  return sendSuccess(res, {
    message: 'Services overview fetched',
    data: row
      ? {
        id: row.id,
        eyebrow: row.eyebrow,
        title: row.title,
        description: row.description,
        highlights: parseJsonField(row.highlights, []),
        bgImage: row.bg_image,
        updatedAt: row.updated_at,
      }
      : null,
  });
});

async function buildCategoriesWithServices(allServices) {
  const [catRows] = await pool.query(
    'SELECT * FROM service_categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC',
  );
  let mappingRows = [];
  try {
    const [rows] = await pool.query(
      'SELECT category_id, service_id, sort_order FROM service_category_items ORDER BY sort_order ASC, id ASC',
    );
    mappingRows = rows;
  } catch {
    mappingRows = [];
  }

  const serviceByDbId = new Map(allServices.map((s) => [s.dbId, s]));

  return catRows.map((cat) => {
    const ordered = [];
    const seen = new Set();

    for (const m of mappingRows) {
      if (m.category_id === cat.id) {
        const svc = serviceByDbId.get(m.service_id);
        if (svc && !seen.has(svc.dbId)) {
          ordered.push(svc);
          seen.add(svc.dbId);
        }
      }
    }

    for (const svc of allServices) {
      if (svc.categoryId === cat.id && !seen.has(svc.dbId)) {
        ordered.push(svc);
        seen.add(svc.dbId);
      }
    }

    return {
      id: cat.id,
      number: cat.category_number || String(cat.sort_order || 1).padStart(2, '0'),
      name: cat.name,
      slug: cat.slug,
      tagline: cat.tagline || '',
      description: cat.description || ordered[0]?.description || '',
      overview: cat.overview || ordered[0]?.overview || '',
      image: cat.image_path || ordered[0]?.image || '',
      sortOrder: cat.sort_order,
      serviceCount: ordered.length,
      services: ordered,
    };
  });
}

const getServiceCategories = asyncHandler(async (req, res) => {
  const allServices = await fetchServicesWithRelations({ onlyActive: true });
  const categories = await buildCategoriesWithServices(allServices);
  return sendSuccess(res, {
    message: 'Service categories fetched',
    data: categories.map(({ services: _s, ...cat }) => cat),
  });
});

const getServices = asyncHandler(async (req, res) => {
  const categorySlug = cleanText(req.query.categorySlug || '', 120).toLowerCase();
  const categoryName = cleanText(req.query.category || '', 120);

  const [[overviewRows], allActiveServices] = await Promise.all([
    pool.query('SELECT * FROM services_overview_settings ORDER BY id ASC LIMIT 1'),
    fetchServicesWithRelations({ onlyActive: true }),
  ]);

  const categories = await buildCategoriesWithServices(allActiveServices);
  const serviceList = categorySlug || categoryName
    ? await fetchServicesWithRelations({ onlyActive: true, categorySlug, categoryName })
    : allActiveServices;

  const overview = overviewRows[0]
    ? {
      eyebrow: overviewRows[0].eyebrow,
      title: overviewRows[0].title,
      description: overviewRows[0].description,
      highlights: parseJsonField(overviewRows[0].highlights, []),
      bgImage: overviewRows[0].bg_image,
    }
    : null;

  return sendSuccess(res, {
    message: 'Services fetched',
    data: {
      overview,
      categories,
      services: serviceList,
    },
  });
});

const getServiceBySlug = asyncHandler(async (req, res, next) => {
  const slug = cleanText(req.params.slug, 140).toLowerCase();
  const allActive = await fetchServicesWithRelations({ onlyActive: true });
  const categories = await buildCategoriesWithServices(allActive);

  // 1) Match individual Service slug first
  const directService = allActive.find((s) => s.slug === slug);
  if (directService) {
    const ownerCat = categories.find((c) => c.id === directService.categoryId) || null;
    const categoryServices = ownerCat?.services?.length ? ownerCat.services : [directService];
    const sameCat = allActive.filter((s) => s.slug !== slug && s.category === directService.category);
    const others = allActive.filter((s) => s.slug !== slug && s.category !== directService.category);
    const relatedServices = [...sameCat, ...others].slice(0, 3);

    return sendSuccess(res, {
      message: 'Service detail fetched',
      data: {
        mode: 'service',
        category: ownerCat
          ? {
              id: ownerCat.id,
              number: ownerCat.number,
              name: ownerCat.name,
              slug: ownerCat.slug,
              tagline: ownerCat.tagline,
              description: ownerCat.description,
              overview: ownerCat.overview,
              image: ownerCat.image,
            }
          : null,
        categoryServices,
        categories: categories.map(({ services: _s, ...c }) => c),
        allServices: allActive,
        service: directService,
        relatedServices,
      },
    });
  }

  // 2) Fallback to Category slug (e.g. personal-property-management, rental-property-management, documentation-works)
  const matchedCat = categories.find((c) => c.slug === slug);
  if (matchedCat && matchedCat.services.length > 0) {
    const primaryService = matchedCat.services[0];
    const inCategoryIds = new Set(matchedCat.services.map((s) => s.dbId));
    const relatedServices = allActive.filter((s) => !inCategoryIds.has(s.dbId)).slice(0, 3);

    return sendSuccess(res, {
      message: 'Category service detail fetched',
      data: {
        mode: 'category',
        category: {
          id: matchedCat.id,
          number: matchedCat.number,
          name: matchedCat.name,
          slug: matchedCat.slug,
          tagline: matchedCat.tagline,
          description: matchedCat.description,
          overview: matchedCat.overview,
          image: matchedCat.image,
        },
        categoryServices: matchedCat.services,
        categories: categories.map(({ services: _s, ...c }) => c),
        allServices: allActive,
        service: primaryService,
        relatedServices,
      },
    });
  }

  return next(new AppError('Service not found', 404));
});

const getBlogCategories = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT bc.id, bc.name, bc.slug, bc.sort_order, COUNT(b.id) AS post_count
     FROM blog_categories bc
     LEFT JOIN blogs b ON b.category_id = bc.id AND b.is_active = 1
     WHERE bc.is_active = 1
     GROUP BY bc.id
     ORDER BY bc.sort_order ASC, bc.id ASC`,
  );

  return sendSuccess(res, {
    message: 'Blog categories fetched',
    data: rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      sortOrder: r.sort_order,
      postCount: Number(r.post_count),
    })),
  });
});

const getBlogs = asyncHandler(async (req, res) => {
  const categoryName = cleanText(req.query.category || '', 120);
  const categorySlug = cleanText(req.query.categorySlug || '', 120).toLowerCase();
  const search = cleanText(req.query.search || '', 120);
  const hasPagination = req.query.page !== undefined || req.query.limit !== undefined;

  const conditions = ['b.is_active = 1', 'bc.is_active = 1'];
  const params = [];

  if (categoryName && categoryName !== 'All Articles') {
    conditions.push('bc.name = ?');
    params.push(categoryName);
  }
  if (categorySlug && categorySlug !== 'all' && categorySlug !== 'all-articles') {
    conditions.push('bc.slug = ?');
    params.push(categorySlug);
  }
  if (search) {
    conditions.push('(b.title LIKE ? OR b.excerpt LIKE ? OR bc.name LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like);
  }

  const whereSql = `WHERE ${conditions.join(' AND ')}`;

  const [catRows] = await pool.query(
    `SELECT bc.id, bc.name, bc.slug, bc.sort_order, COUNT(b.id) AS post_count
     FROM blog_categories bc
     LEFT JOIN blogs b ON b.category_id = bc.id AND b.is_active = 1
     WHERE bc.is_active = 1
     GROUP BY bc.id
     ORDER BY bc.sort_order ASC, bc.id ASC`,
  );

  const categories = catRows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    sortOrder: c.sort_order,
    postCount: Number(c.post_count),
  }));

  if (hasPagination) {
    const { page, limit, offset } = parsePagination(req.query, { defaultLimit: 6, maxLimit: 50 });
    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM blogs b INNER JOIN blog_categories bc ON bc.id = b.category_id ${whereSql}`,
      params,
    );
    const total = Number(countRows[0].total);
    const [rows] = await pool.query(
      `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug
       FROM blogs b
       INNER JOIN blog_categories bc ON bc.id = b.category_id
       ${whereSql}
       ORDER BY b.sort_order ASC, b.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    );

    return sendSuccess(res, {
      message: 'Blogs fetched',
      data: {
        categories,
        posts: rows.map(mapBlog),
      },
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  }

  const [rows] = await pool.query(
    `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug
     FROM blogs b
     INNER JOIN blog_categories bc ON bc.id = b.category_id
     ${whereSql}
     ORDER BY b.sort_order ASC, b.id DESC`,
    params,
  );

  return sendSuccess(res, {
    message: 'Blogs fetched',
    data: {
      categories,
      posts: rows.map(mapBlog),
    },
  });
});

const getBlogBySlug = asyncHandler(async (req, res, next) => {
  const slugOrId = cleanText(req.params.slug, 180);

  const [allRows] = await pool.query(
    `SELECT b.*, bc.name AS category_name, bc.slug AS category_slug
     FROM blogs b
     INNER JOIN blog_categories bc ON bc.id = b.category_id
     WHERE b.is_active = 1 AND bc.is_active = 1
     ORDER BY b.sort_order ASC, b.id DESC`,
  );

  const posts = allRows.map(mapBlog);
  const currentIndex = posts.findIndex(
    (p) => p.slug === slugOrId || String(p.id) === slugOrId,
  );

  if (currentIndex === -1) {
    return next(new AppError('Blog post not found', 404));
  }

  const post = posts[currentIndex];
  const prevPost =
    currentIndex > 0 ? { id: posts[currentIndex - 1].id, slug: posts[currentIndex - 1].slug, title: posts[currentIndex - 1].title } : null;
  const nextPost =
    currentIndex < posts.length - 1
      ? { id: posts[currentIndex + 1].id, slug: posts[currentIndex + 1].slug, title: posts[currentIndex + 1].title }
      : null;

  return sendSuccess(res, {
    message: 'Blog detail fetched',
    data: {
      post,
      prevPost,
      nextPost,
    },
  });
});

module.exports = {
  getBootstrap,
  getSettings,
  getNavigation,
  getSocials,
  getHomePage,
  getHeroSlides,
  getRevealSlides,
  getHowItWorks,
  getWhyChooseUs,
  getTestimonials,
  getAboutPage,
  getMissionPillars,
  getWorkSteps,
  getServicesOverview,
  getServiceCategories,
  getServices,
  getServiceBySlug,
  getBlogCategories,
  getBlogs,
  getBlogBySlug,
};
