import siteSnapshot from '../data/siteSnapshot.json';

export const MEDIA_BASE_URL = '';

/**
 * Resolve any image URL against local static public assets (`/uploads/...`).
 */
export function resolveMediaUrl(filePath) {
  if (!filePath) return '';
  if (/^(https?:)?\/\//i.test(filePath) || filePath.startsWith('data:') || filePath.startsWith('blob:')) {
    return filePath;
  }
  if (filePath.startsWith('/assets/') || filePath.startsWith('/src/') || filePath.startsWith('/uploads/')) {
    return filePath;
  }
  return `/${filePath.replace(/^\/+/, '')}`;
}

function createNotFoundError(message) {
  const err = new Error(message || 'Requested item was not found');
  err.status = 404;
  return err;
}

function createStaticFormUnavailableError(label = 'enquiry') {
  const err = new Error(
    `Live ${label} submission is unavailable in this static presentation preview. Please connect with our team directly via Phone, WhatsApp, or Email.`,
  );
  err.status = 503;
  return err;
}

export const publicApi = {
  getBootstrap: async () => ({
    success: true,
    data: siteSnapshot.bootstrap,
  }),

  getHome: async () => ({
    success: true,
    data: siteSnapshot.home,
  }),

  getAbout: async () => ({
    success: true,
    data: siteSnapshot.about,
  }),

  getServices: async (params) => {
    const base = siteSnapshot.services || { overview: null, categories: [], services: [] };
    const categoryFilter = String(params?.category || '').trim().toLowerCase();
    if (!categoryFilter || categoryFilter === 'all') {
      return { success: true, data: base };
    }
    const filteredServices = (base.services || []).filter(
      (s) =>
        String(s.categorySlug || '').toLowerCase() === categoryFilter ||
        String(s.category || '').toLowerCase() === categoryFilter,
    );
    return {
      success: true,
      data: {
        ...base,
        services: filteredServices,
      },
    };
  },

  getServiceBySlug: async (slug) => {
    const key = decodeURIComponent(String(slug || '')).trim().toLowerCase();
    const details = siteSnapshot.serviceDetails || {};
    const matched =
      details[key] ||
      Object.values(details).find(
        (entry) => String(entry?.service?.slug || '').toLowerCase() === key,
      );

    if (!matched) {
      throw createNotFoundError('Service not found');
    }
    return { success: true, data: matched };
  },

  getNriPage: async () => ({
    success: true,
    data: siteSnapshot.nri,
  }),

  getGallery: async () => ({
    success: true,
    data: siteSnapshot.gallery,
  }),

  getTestimonials: async () => ({
    success: true,
    data: siteSnapshot.testimonials || [],
  }),

  getBlogs: async (params) => {
    const base = siteSnapshot.blogs || { blogs: [], categories: [] };
    const rawList = Array.isArray(base) ? base : base.blogs || base.items || [];
    const categoryFilter = String(params?.category || '').trim().toLowerCase();
    const search = String(params?.search || '').trim().toLowerCase();

    const filtered = rawList.filter((item) => {
      if (categoryFilter && categoryFilter !== 'all') {
        const matchCat =
          String(item.categorySlug || '').toLowerCase() === categoryFilter ||
          String(item.category || '').toLowerCase() === categoryFilter;
        if (!matchCat) return false;
      }
      if (search) {
        const hay = `${item.title || ''} ${item.excerpt || ''} ${item.category || ''}`.toLowerCase();
        if (!hay.includes(search)) return false;
      }
      return true;
    });

    if (Array.isArray(base)) {
      return { success: true, data: filtered };
    }
    return {
      success: true,
      data: {
        ...base,
        ...(base.blogs ? { blogs: filtered } : { items: filtered }),
      },
    };
  },

  getBlogBySlug: async (slug) => {
    const key = decodeURIComponent(String(slug || '')).trim().toLowerCase();
    const details = siteSnapshot.blogDetails || {};
    const matched = details[key];
    if (!matched) {
      throw createNotFoundError('Blog article not found');
    }
    return { success: true, data: matched };
  },

  submitContactEnquiry: async () => {
    throw createStaticFormUnavailableError('contact enquiry');
  },

  submitQuoteEnquiry: async () => {
    throw createStaticFormUnavailableError('quote enquiry');
  },

  submitNriEnquiry: async () => {
    throw createStaticFormUnavailableError('NRI property enquiry');
  },

  submitPartnerEnquiry: async () => {
    throw createStaticFormUnavailableError('partnership enquiry');
  },
};
