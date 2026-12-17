export const PATHS = {
  home: '/',
  about: '/about',
  services: '/services',
  serviceDetail: '/services/:slug',
  blogs: '/blogs',
  blogDetail: '/blogs/:slug',
  contact: '/contact',
};

export const getServiceDetailPath = (slug) => `${PATHS.services}/${slug}`;
export const getBlogDetailPath = (slug) => `${PATHS.blogs}/${slug}`;
