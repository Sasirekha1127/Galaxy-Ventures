const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1'
).replace(/\/+$/, '');

export const MEDIA_BASE_URL = (
  import.meta.env.VITE_MEDIA_BASE_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

export function resolveMediaUrl(filePath) {
  if (!filePath) return '';
  if (/^(https?:)?\/\//i.test(filePath) || filePath.startsWith('data:') || filePath.startsWith('blob:')) {
    return filePath;
  }
  if (filePath.startsWith('/assets/') || filePath.startsWith('/src/')) {
    return filePath;
  }
  return `${MEDIA_BASE_URL}${filePath.startsWith('/') ? '' : '/'}${filePath}`;
}

async function apiRequest(method, path, { body, params } = {}) {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  const headers = {};
  let fetchBody;
  if (body !== undefined) {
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
    const err = new Error(payload?.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.errors = payload?.errors;
    throw err;
  }

  return payload;
}

export const publicApi = {
  getBootstrap: () => apiRequest('GET', '/public/bootstrap'),
  getHome: () => apiRequest('GET', '/public/home'),
  getAbout: () => apiRequest('GET', '/public/about'),
  getServices: (params) => apiRequest('GET', '/public/services', { params }),
  getServiceBySlug: (slug) => apiRequest('GET', `/public/services/${encodeURIComponent(slug)}`),
  getNriPage: () => apiRequest('GET', '/public/nri'),
  getGallery: () => apiRequest('GET', '/public/gallery'),
  getTestimonials: () => apiRequest('GET', '/public/testimonials'),
  getBlogs: (params) => apiRequest('GET', '/public/blogs', { params }),
  getBlogBySlug: (slug) => apiRequest('GET', `/public/blogs/${encodeURIComponent(slug)}`),
  submitContactEnquiry: (data) => apiRequest('POST', '/public/enquiries/contact', { body: data }),
  submitQuoteEnquiry: (data) => apiRequest('POST', '/public/enquiries/quote', { body: data }),
  submitNriEnquiry: (data) => apiRequest('POST', '/public/enquiries/nri', { body: data }),
  submitPartnerEnquiry: (data) => apiRequest('POST', '/public/enquiries/partner', { body: data }),
};
