const { pool, parseJsonField } = require('../config/db');

function mapWebsiteSettings(row) {
  if (!row) return null;
  return {
    id: row.id,
    siteName: row.site_name,
    tagline: row.tagline,
    headerCtaText: row.header_cta_text || 'Contact',
    headerFollowLabel: row.header_follow_label || 'Follow Us',
    location: row.location,
    email: row.email,
    phone: row.phone,
    phoneHref: row.phone_href,
    whatsappHref: row.whatsapp_href,
    whatsappTooltip: row.whatsapp_tooltip || 'WhatsApp',
    phoneTooltip: row.phone_tooltip || 'Call Us',
    showFloatingContact: row.show_floating_contact !== 0,
    hoursPrimary: row.hours_primary,
    hoursSecondary: row.hours_secondary,
    mapUrl: row.map_embed_url,
    enquiryCities: parseJsonField(row.enquiry_cities, []),
    defaultDistrict: row.default_district || 'sulur',
    ctaHeading: row.cta_heading,
    ctaDescription: row.cta_description,
    ctaButtonText: row.cta_button_text,
    ctaBgImage: row.cta_bg_image,
    showConsultationCta: row.show_consultation_cta !== 0,
    pageHeroBgImage: row.page_hero_bg_image,
    popupBannerImage: row.popup_banner_image,
    enquiryDefaultImage: row.enquiry_default_image,
    popupEnabled: row.popup_enabled !== 0,
    popupBrandLine1: row.popup_brand_line_1 || 'Galaxy',
    popupBrandLine2: row.popup_brand_line_2 || 'Ventures',
    popupQuickTag: row.popup_quick_tag || 'Quick Snap',
    popupBadge: row.popup_badge,
    popupHeading: row.popup_heading,
    popupSubheading: row.popup_subheading,
    popupPrimaryLabel: row.popup_primary_label,
    popupCtaHeading: row.popup_cta_heading,
    popupCtaDescription: row.popup_cta_description,
    popupDelayMs: Number(row.popup_delay_ms ?? 10000),
    popupEnquireBtnText: row.popup_enquire_btn_text || 'Enquire Now',
    popupExploreBtnText: row.popup_explore_btn_text || 'Explore Our Services',
    serviceCardBtnText: row.service_card_btn_text || 'View service',
    footerAboutText: row.footer_about_text,
    footerQuickTitle: row.footer_quick_title || 'Quick Links',
    footerServicesTitle: row.footer_services_title || 'Property Management',
    footerContactTitle: row.footer_contact_title || 'Contact Details',
    copyrightText: row.copyright_text,
    footerDevelopedPrefix: row.footer_developed_prefix || 'Developed by',
    developerCredit: row.developer_credit,
    updatedAt: row.updated_at,
  };
}

function mapHomeContent(row) {
  if (!row) return null;
  return {
    id: row.id,
    aboutEyebrow: row.about_eyebrow,
    aboutTitle: row.about_title,
    aboutLead: row.about_lead,
    aboutImage: row.about_image,
    aboutBadgeCount: Number(row.about_badge_count || 9),
    aboutBadgeLabel: row.about_badge_label,
    aboutBadgeSublabel: row.about_badge_sublabel,
    aboutPillars: parseJsonField(row.about_pillars, []),
    aboutCtaText: row.about_cta_text,
    aboutCtaLink: row.about_cta_link || '/about',
    aboutSecondaryCtaText: row.about_secondary_cta_text,
    aboutSecondaryCtaLink: row.about_secondary_cta_link || '/services',
    servicesEyebrow: row.services_eyebrow,
    servicesTitle: row.services_title,
    servicesCtaText: row.services_cta_text,
    servicesBgImage: row.services_bg_image,
    howEyebrow: row.how_eyebrow,
    howTitle: row.how_title,
    howSubtitle: row.how_subtitle,
    howBgImage: row.how_bg_image,
    whyLabel: row.why_label,
    whyTitle: row.why_title,
    testimonialLabel: row.testimonial_label,
    testimonialTitle: row.testimonial_title,
    testimonialSummary: row.testimonial_summary,
    updatedAt: row.updated_at,
  };
}

function mapAboutContent(row) {
  if (!row) return null;
  return {
    id: row.id,
    heroTitle: row.hero_title,
    heroCrumb: row.hero_crumb,
    heroBgImage: row.hero_bg_image || '',
    storyLabel: row.story_label,
    storyHeading: row.story_heading,
    storyDescription: row.story_description,
    storyImage1: row.story_image_1,
    storyImage2: row.story_image_2,
    storyCaption: row.story_caption,
    storyHighlights: parseJsonField(row.story_highlights, []),
    visionSectionLabel: row.vision_section_label,
    visionSectionTitle: row.vision_section_title,
    approachLabel: row.approach_label,
    approachTitle: row.approach_title,
    dedicatedLabel: row.dedicated_label,
    dedicatedTitle: row.dedicated_title,
    dedicatedLead: row.dedicated_lead,
    dedicatedImage: row.dedicated_image,
    dedicatedPoints: parseJsonField(row.dedicated_points, []),
    whyLabel: row.why_label || '',
    whyTitle: row.why_title || '',
    updatedAt: row.updated_at,
  };
}

function mapHeroSlide(row) {
  return {
    id: row.slug || row.id,
    dbId: row.id,
    slug: row.slug,
    tagLine: row.tag_line,
    titleLine1: row.title_line_1,
    titleLine2: row.title_line_2,
    titleAccents: parseJsonField(row.title_accents, []),
    description: row.description || '',
    ctaText: row.cta_text,
    ctaLink: row.cta_link,
    background: row.background_image,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

function mapRevealSlide(row) {
  return {
    id: row.slide_key || row.id,
    dbId: row.id,
    slideKey: row.slide_key,
    index: row.slide_index,
    label: row.label,
    title: row.title,
    caption: row.caption,
    image: row.image_path,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

function mapHowItWorksStep(row) {
  return {
    id: row.id,
    step: row.step_number,
    icon: row.icon_key,
    title: row.title,
    desc: row.description,
    duration: row.duration_ms,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

function mapWhyChooseUsItem(row) {
  return {
    id: row.item_key || row.id,
    dbId: row.id,
    itemKey: row.item_key,
    icon: row.icon_key,
    title: row.title,
    description: row.description,
    duration: row.duration_ms,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

function mapTestimonial(row) {
  return {
    id: row.client_key || String(row.id),
    dbId: row.id,
    clientKey: row.client_key,
    name: row.client_name,
    role: row.client_role,
    quote: row.quote,
    rating: row.rating,
    showInHeroMarquee: row.show_in_hero_marquee === 1,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

function mapMissionPillar(row) {
  return {
    id: row.pillar_key || String(row.id),
    dbId: row.id,
    pillarKey: row.pillar_key,
    tag: row.tag,
    title: row.title,
    text: row.description || undefined,
    points: row.points ? parseJsonField(row.points, []) : undefined,
    icon: row.icon_class,
    featured: row.is_featured === 1,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

function mapWorkStep(row) {
  return {
    id: row.id,
    step: row.step_number,
    eyebrow: row.eyebrow,
    title: row.title,
    text: row.description,
    image: row.image_path,
    duration: row.duration_ms,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
  };
}

function mapBlog(row) {
  return {
    id: row.id,
    slug: row.slug,
    categoryId: row.category_id,
    category: row.category_name || '',
    categorySlug: row.category_slug || '',
    title: row.title,
    excerpt: row.excerpt,
    quote: row.quote || '',
    content: parseJsonField(row.content, []),
    keyTakeaways: parseJsonField(row.key_takeaways, []),
    author: row.author,
    authorRole: row.author_role,
    date: row.published_date,
    readTime: row.read_time,
    image: row.image_path,
    sortOrder: row.sort_order,
    isActive: row.is_active === 1,
    metaTitle: row.meta_title || '',
    metaDescription: row.meta_description || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function fetchServicesWithRelations({ onlyActive = true, categorySlug = '', categoryName = '' } = {}) {
  const conditions = [];
  const params = [];

  if (onlyActive) {
    conditions.push('s.is_active = 1');
    conditions.push('sc.is_active = 1');
  }

  if (categorySlug && categorySlug !== 'all' && categorySlug !== 'all-services') {
    conditions.push('sc.slug = ?');
    params.push(categorySlug);
  }

  if (categoryName && categoryName !== 'All Services') {
    conditions.push('sc.name = ?');
    params.push(categoryName);
  }

  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const [services] = await pool.query(
    `SELECT s.*, sc.name AS category_name, sc.slug AS category_slug
     FROM services s
     INNER JOIN service_categories sc ON sc.id = s.category_id
     ${whereSql}
     ORDER BY s.sort_order ASC, s.id ASC`,
    params,
  );

  if (services.length === 0) {
    return [];
  }

  const serviceIds = services.map((s) => s.id);
  const placeholders = serviceIds.map(() => '?').join(',');

  const [deliverables] = await pool.query(
    `SELECT id, service_id, item_text, sort_order FROM service_deliverables WHERE service_id IN (${placeholders}) ORDER BY sort_order ASC, id ASC`,
    serviceIds,
  );
  const [audiences] = await pool.query(
    `SELECT id, service_id, audience_label, sort_order FROM service_ideal_audiences WHERE service_id IN (${placeholders}) ORDER BY sort_order ASC, id ASC`,
    serviceIds,
  );
  const [steps] = await pool.query(
    `SELECT id, service_id, step_number, title, description, sort_order FROM service_process_steps WHERE service_id IN (${placeholders}) ORDER BY sort_order ASC, id ASC`,
    serviceIds,
  );

  const deliverablesBySvc = new Map();
  for (const d of deliverables) {
    if (!deliverablesBySvc.has(d.service_id)) deliverablesBySvc.set(d.service_id, []);
    deliverablesBySvc.get(d.service_id).push(d);
  }

  const audiencesBySvc = new Map();
  for (const a of audiences) {
    if (!audiencesBySvc.has(a.service_id)) audiencesBySvc.set(a.service_id, []);
    audiencesBySvc.get(a.service_id).push(a);
  }

  const stepsBySvc = new Map();
  for (const st of steps) {
    if (!stepsBySvc.has(st.service_id)) stepsBySvc.set(st.service_id, []);
    stepsBySvc.get(st.service_id).push(st);
  }

  return services.map((s) => {
    const dRows = deliverablesBySvc.get(s.id) || [];
    const aRows = audiencesBySvc.get(s.id) || [];
    const pRows = stepsBySvc.get(s.id) || [];

    return {
      id: s.slug,
      dbId: s.id,
      slug: s.slug,
      number: s.service_number,
      categoryId: s.category_id,
      category: s.category_name,
      categorySlug: s.category_slug,
      title: s.title,
      tagline: s.tagline,
      description: s.short_description,
      popupSummary: s.popup_summary,
      overview: s.overview,
      turnaround: s.turnaround,
      reporting: s.reporting,
      image: s.image_path,
      sortOrder: s.sort_order,
      showInHomeSlider: s.show_in_home_slider === 1,
      showInPopup: s.show_in_popup === 1,
      isActive: s.is_active === 1,
      metaTitle: s.meta_title || '',
      metaDescription: s.meta_description || '',
      deliverables: dRows.map((d) => d.item_text),
      deliverableItems: dRows.map((d) => ({
        id: d.id,
        text: d.item_text,
        sortOrder: d.sort_order,
      })),
      idealFor: aRows.map((a) => a.audience_label),
      idealAudienceItems: aRows.map((a) => ({
        id: a.id,
        label: a.audience_label,
        sortOrder: a.sort_order,
      })),
      processSteps: pRows.map((p) => ({
        id: p.id,
        step: p.step_number,
        title: p.title,
        text: p.description,
        sortOrder: p.sort_order,
      })),
      createdAt: s.created_at,
      updatedAt: s.updated_at,
    };
  });
}

module.exports = {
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
};
