const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'
).replace(/\/+$/, '');

export const MEDIA_BASE_URL = (
  import.meta.env.VITE_MEDIA_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

const TOKEN_STORAGE_KEY = 'gv_admin_token';

let unauthorizedHandler = null;

export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export function getStoredToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function resolveMediaUrl(filePath) {
  if (!filePath) return '';
  if (/^https?:\/\//i.test(filePath)) return filePath;
  return `${MEDIA_BASE_URL}${filePath.startsWith('/') ? '' : '/'}${filePath}`;
}

export class ApiError extends Error {
  constructor(message, status = 500, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request(method, path, { body, params, isAuthLogin = false } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const headers = {};
  const token = getStoredToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let fetchBody;
  if (body instanceof FormData) {
    fetchBody = body;
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    fetchBody = JSON.stringify(body);
  }

  const response = await fetch(url.toString(), {
    method,
    headers,
    body: fetchBody,
    cache: 'no-store',
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : { success: response.ok, message: await response.text() };

  if (!response.ok) {
    if (response.status === 401 && !isAuthLogin && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiError(
      payload?.message || `Request failed with status ${response.status}`,
      response.status,
      payload?.errors || null,
    );
  }

  return payload;
}

export const authApi = {
  login: (credentials) =>
    request('POST', '/auth/login', { body: credentials, isAuthLogin: true }),
  me: () => request('GET', '/auth/me'),
  logout: () => request('POST', '/auth/logout'),
  changePassword: (data) => request('PUT', '/auth/password', { body: data }),
};

export const dashboardApi = {
  getSummary: () => request('GET', '/admin/dashboard'),
};

export const settingsApi = {
  get: () => request('GET', '/admin/settings'),
  update: (data) => request('PUT', '/admin/settings', { body: data }),
};

export const homeCmsApi = {
  getContent: () => request('GET', '/admin/home/content'),
  updateContent: (data) => request('PUT', '/admin/home/content', { body: data }),

  listHeroSlides: () => request('GET', '/admin/home/hero-slides'),
  createHeroSlide: (data) => request('POST', '/admin/home/hero-slides', { body: data }),
  updateHeroSlide: (id, data) => request('PUT', `/admin/home/hero-slides/${id}`, { body: data }),
  deleteHeroSlide: (id) => request('DELETE', `/admin/home/hero-slides/${id}`),

  listRevealSlides: () => request('GET', '/admin/home/reveal-slides'),
  createRevealSlide: (data) => request('POST', '/admin/home/reveal-slides', { body: data }),
  updateRevealSlide: (id, data) => request('PUT', `/admin/home/reveal-slides/${id}`, { body: data }),
  deleteRevealSlide: (id) => request('DELETE', `/admin/home/reveal-slides/${id}`),

  listHowItWorks: () => request('GET', '/admin/home/how-it-works'),
  createHowItWorks: (data) => request('POST', '/admin/home/how-it-works', { body: data }),
  updateHowItWorks: (id, data) => request('PUT', `/admin/home/how-it-works/${id}`, { body: data }),
  deleteHowItWorks: (id) => request('DELETE', `/admin/home/how-it-works/${id}`),

  listWhyChooseUs: () => request('GET', '/admin/home/why-choose-us'),
  createWhyChooseUs: (data) => request('POST', '/admin/home/why-choose-us', { body: data }),
  updateWhyChooseUs: (id, data) => request('PUT', `/admin/home/why-choose-us/${id}`, { body: data }),
  deleteWhyChooseUs: (id) => request('DELETE', `/admin/home/why-choose-us/${id}`),
};

export const aboutCmsApi = {
  getContent: () => request('GET', '/admin/about/content'),
  updateContent: (data) => request('PUT', '/admin/about/content', { body: data }),

  listMissionPillars: () => request('GET', '/admin/about/mission-pillars'),
  createMissionPillar: (data) => request('POST', '/admin/about/mission-pillars', { body: data }),
  updateMissionPillar: (id, data) =>
    request('PUT', `/admin/about/mission-pillars/${id}`, { body: data }),
  deleteMissionPillar: (id) => request('DELETE', `/admin/about/mission-pillars/${id}`),

  listWorkSteps: () => request('GET', '/admin/about/work-steps'),
  createWorkStep: (data) => request('POST', '/admin/about/work-steps', { body: data }),
  updateWorkStep: (id, data) => request('PUT', `/admin/about/work-steps/${id}`, { body: data }),
  deleteWorkStep: (id) => request('DELETE', `/admin/about/work-steps/${id}`),
};

export const servicesApi = {
  getOverview: () => request('GET', '/admin/services/overview'),
  updateOverview: (data) => request('PUT', '/admin/services/overview', { body: data }),

  listCategories: () => request('GET', '/admin/service-categories'),
  createCategory: (data) => request('POST', '/admin/service-categories', { body: data }),
  updateCategory: (id, data) => request('PUT', `/admin/service-categories/${id}`, { body: data }),
  deleteCategory: (id) => request('DELETE', `/admin/service-categories/${id}`),

  list: (params) => request('GET', '/admin/services', { params }),
  get: (id) => request('GET', `/admin/services/${id}`),
  create: (data) => request('POST', '/admin/services', { body: data }),
  update: (id, data) => request('PUT', `/admin/services/${id}`, { body: data }),
  remove: (id) => request('DELETE', `/admin/services/${id}`),
};

export const blogsApi = {
  listCategories: () => request('GET', '/admin/blog-categories'),
  createCategory: (data) => request('POST', '/admin/blog-categories', { body: data }),
  updateCategory: (id, data) => request('PUT', `/admin/blog-categories/${id}`, { body: data }),
  deleteCategory: (id) => request('DELETE', `/admin/blog-categories/${id}`),

  list: (params) => request('GET', '/admin/blogs', { params }),
  get: (id) => request('GET', `/admin/blogs/${id}`),
  create: (data) => request('POST', '/admin/blogs', { body: data }),
  update: (id, data) => request('PUT', `/admin/blogs/${id}`, { body: data }),
  remove: (id) => request('DELETE', `/admin/blogs/${id}`),
};

export const testimonialsApi = {
  list: () => request('GET', '/admin/testimonials'),
  create: (data) => request('POST', '/admin/testimonials', { body: data }),
  update: (id, data) => request('PUT', `/admin/testimonials/${id}`, { body: data }),
  remove: (id) => request('DELETE', `/admin/testimonials/${id}`),
};

export const seoApi = {
  list: () => request('GET', '/admin/seo'),
  upsert: (routeKey, data) => request('PUT', `/admin/seo/${routeKey}`, { body: data }),
};

export const mediaApi = {
  list: (params) => request('GET', '/admin/media', { params }),
  upload: (file, folder = 'general') => {
    const formData = new FormData();
    formData.append('folder', folder);
    formData.append('file', file);
    return request('POST', '/admin/media/upload', { body: formData });
  },
  remove: (id) => request('DELETE', `/admin/media/${id}`),
};

export const enquiriesApi = {
  listContact: (params) => request('GET', '/admin/enquiries/contact', { params }),
  getContact: (id) => request('GET', `/admin/enquiries/contact/${id}`),
  updateContact: (id, data) => request('PATCH', `/admin/enquiries/contact/${id}`, { body: data }),
  deleteContact: (id) => request('DELETE', `/admin/enquiries/contact/${id}`),

  listQuote: (params) => request('GET', '/admin/enquiries/quote', { params }),
  getQuote: (id) => request('GET', `/admin/enquiries/quote/${id}`),
  updateQuote: (id, data) => request('PATCH', `/admin/enquiries/quote/${id}`, { body: data }),
  deleteQuote: (id) => request('DELETE', `/admin/enquiries/quote/${id}`),

  listPartner: (params) => request('GET', '/admin/enquiries/partner', { params }),
  getPartner: (id) => request('GET', `/admin/enquiries/partner/${id}`),
  updatePartner: (id, data) => request('PATCH', `/admin/enquiries/partner/${id}`, { body: data }),
  deletePartner: (id) => request('DELETE', `/admin/enquiries/partner/${id}`),
};

export const nriApi = {
  listEnquiries: (params) => request('GET', '/admin/nri/enquiries', { params }),
  getEnquiry: (id) => request('GET', `/admin/nri/enquiries/${id}`),
  updateEnquiry: (id, data) => request('PATCH', `/admin/nri/enquiries/${id}`, { body: data }),
  deleteEnquiry: (id) => request('DELETE', `/admin/nri/enquiries/${id}`),

  getCms: () => request('GET', '/admin/nri/cms'),
  updateSections: (data) => request('PUT', '/admin/nri/sections', { body: data }),
  createService: (data) => request('POST', '/admin/nri/services', { body: data }),
  updateService: (id, data) => request('PUT', `/admin/nri/services/${id}`, { body: data }),
  deleteService: (id) => request('DELETE', `/admin/nri/services/${id}`),
  createFaq: (data) => request('POST', '/admin/nri/faqs', { body: data }),
  updateFaq: (id, data) => request('PUT', `/admin/nri/faqs/${id}`, { body: data }),
  deleteFaq: (id) => request('DELETE', `/admin/nri/faqs/${id}`),
};

export const galleryApi = {
  list: (params) => request('GET', '/admin/gallery', { params }),
  create: (data) => request('POST', '/admin/gallery', { body: data }),
  update: (id, data) => request('PUT', `/admin/gallery/${id}`, { body: data }),
  remove: (id) => request('DELETE', `/admin/gallery/${id}`),
};
