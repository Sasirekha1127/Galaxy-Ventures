const express = require('express');
const { body, param } = require('express-validator');
const { authenticateAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');
const dashboardController = require('../controllers/dashboard.controller');
const settingsController = require('../controllers/settings.controller');
const homeCmsController = require('../controllers/homeCms.controller');
const aboutCmsController = require('../controllers/aboutCms.controller');
const servicesController = require('../controllers/services.controller');
const blogsController = require('../controllers/blogs.controller');
const testimonialsController = require('../controllers/testimonials.controller');
const enquiriesController = require('../controllers/enquiries.controller');
const nriController = require('../controllers/nri.controller');
const galleryController = require('../controllers/gallery.controller');
const partnerController = require('../controllers/partner.controller');
const seoController = require('../controllers/seo.controller');
const mediaRoutes = require('./media.routes');

const router = express.Router();

// All Admin routes require valid JWT authentication + active admin status
router.use(authenticateAdmin);

const idParam = (name = 'id') => param(name).isInt({ min: 1 }).withMessage(`${name} must be a positive integer`);

// Dashboard
router.get('/dashboard', dashboardController.getDashboardSummary);

// Website Settings
router.get('/settings', settingsController.getSettings);
router.put(
  '/settings',
  [
    body('email').optional({ values: 'falsy' }).trim().isEmail().withMessage('Valid email is required'),
    body('popupDelayMs').optional().isInt({ min: 0, max: 300000 }),
  ],
  validate,
  settingsController.updateSettings,
);

// Navigation Links
router.get('/navigation', settingsController.listNavigation);
router.post(
  '/navigation',
  [
    body('location').isIn(['header', 'footer_quick', 'footer_service']).withMessage('Invalid navigation location'),
    body('label').trim().notEmpty().withMessage('Label is required'),
    body('url').trim().notEmpty().withMessage('URL is required'),
  ],
  validate,
  settingsController.createNavigation,
);
router.patch('/navigation/reorder', settingsController.reorderNavigation);
router.put(
  '/navigation/:id',
  [
    idParam(),
    body('location').optional().isIn(['header', 'footer_quick', 'footer_service']),
  ],
  validate,
  settingsController.updateNavigation,
);
router.delete('/navigation/:id', [idParam()], validate, settingsController.deleteNavigation);

// Social Links
router.get('/socials', settingsController.listSocials);
router.post(
  '/socials',
  [
    body('platform').trim().notEmpty().withMessage('Platform is required'),
    body().custom((v) => {
      if (!String(v.iconClass || v.icon_class || '').trim()) throw new Error('Icon class is required');
      return true;
    }),
    body('url').trim().notEmpty().withMessage('URL is required'),
    body('scope').optional().isIn(['company', 'team', 'both']),
  ],
  validate,
  settingsController.createSocial,
);
router.put(
  '/socials/:id',
  [idParam(), body('scope').optional().isIn(['company', 'team', 'both'])],
  validate,
  settingsController.updateSocial,
);
router.delete('/socials/:id', [idParam()], validate, settingsController.deleteSocial);

// Home CMS
router.get('/home/content', homeCmsController.getHomeContent);
router.put('/home/content', homeCmsController.updateHomeContent);

router.get('/home/hero-slides', homeCmsController.listHeroSlides);
router.post(
  '/home/hero-slides',
  [
    body().custom((v) => {
      if (!String(v.tagLine || v.tag_line || '').trim()) throw new Error('tagLine is required');
      if (!String(v.titleLine1 || v.title_line_1 || '').trim()) throw new Error('titleLine1 is required');
      if (!String(v.titleLine2 || v.title_line_2 || '').trim()) throw new Error('titleLine2 is required');
      return true;
    }),
  ],
  validate,
  homeCmsController.createHeroSlide,
);
router.put('/home/hero-slides/:id', [idParam()], validate, homeCmsController.updateHeroSlide);
router.delete('/home/hero-slides/:id', [idParam()], validate, homeCmsController.deleteHeroSlide);

router.get('/home/reveal-slides', homeCmsController.listRevealSlides);
router.post(
  '/home/reveal-slides',
  [
    body('label').trim().notEmpty().withMessage('label is required'),
    body('title').trim().notEmpty().withMessage('title is required'),
    body('caption').trim().notEmpty().withMessage('caption is required'),
  ],
  validate,
  homeCmsController.createRevealSlide,
);
router.put('/home/reveal-slides/:id', [idParam()], validate, homeCmsController.updateRevealSlide);
router.delete('/home/reveal-slides/:id', [idParam()], validate, homeCmsController.deleteRevealSlide);

router.get('/home/how-it-works', homeCmsController.listHowItWorks);
router.post(
  '/home/how-it-works',
  [
    body('title').trim().notEmpty().withMessage('title is required'),
    body().custom((v) => {
      if (!String(v.step || v.stepNumber || v.step_number || '').trim()) throw new Error('step is required');
      if (!String(v.desc || v.description || '').trim()) throw new Error('description is required');
      return true;
    }),
  ],
  validate,
  homeCmsController.createHowItWorks,
);
router.put('/home/how-it-works/:id', [idParam()], validate, homeCmsController.updateHowItWorks);
router.delete('/home/how-it-works/:id', [idParam()], validate, homeCmsController.deleteHowItWorks);

router.get('/home/why-choose-us', homeCmsController.listWhyChooseUs);
router.post(
  '/home/why-choose-us',
  [
    body('title').trim().notEmpty().withMessage('title is required'),
    body('description').trim().notEmpty().withMessage('description is required'),
  ],
  validate,
  homeCmsController.createWhyChooseUs,
);
router.put('/home/why-choose-us/:id', [idParam()], validate, homeCmsController.updateWhyChooseUs);
router.delete('/home/why-choose-us/:id', [idParam()], validate, homeCmsController.deleteWhyChooseUs);

// About CMS
router.get('/about/content', aboutCmsController.getAboutContent);
router.put('/about/content', aboutCmsController.updateAboutContent);

router.get('/about/mission-pillars', aboutCmsController.listMissionPillars);
router.post(
  '/about/mission-pillars',
  [
    body('tag').trim().notEmpty().withMessage('tag is required'),
    body('title').trim().notEmpty().withMessage('title is required'),
  ],
  validate,
  aboutCmsController.createMissionPillar,
);
router.put('/about/mission-pillars/:id', [idParam()], validate, aboutCmsController.updateMissionPillar);
router.delete('/about/mission-pillars/:id', [idParam()], validate, aboutCmsController.deleteMissionPillar);

router.get('/about/work-steps', aboutCmsController.listWorkSteps);
router.post(
  '/about/work-steps',
  [
    body('eyebrow').trim().notEmpty().withMessage('eyebrow is required'),
    body('title').trim().notEmpty().withMessage('title is required'),
    body().custom((v) => {
      if (!String(v.step || v.stepNumber || v.step_number || '').trim()) throw new Error('step is required');
      if (!String(v.text || v.description || '').trim()) throw new Error('description is required');
      return true;
    }),
  ],
  validate,
  aboutCmsController.createWorkStep,
);
router.put('/about/work-steps/:id', [idParam()], validate, aboutCmsController.updateWorkStep);
router.delete('/about/work-steps/:id', [idParam()], validate, aboutCmsController.deleteWorkStep);

// Services Overview & Categories
router.get('/services/overview', servicesController.getServicesOverview);
router.put('/services/overview', servicesController.updateServicesOverview);

router.get('/service-categories', servicesController.listServiceCategories);
router.post(
  '/service-categories',
  [body('name').trim().notEmpty().withMessage('Category name is required')],
  validate,
  servicesController.createServiceCategory,
);
router.put('/service-categories/:id', [idParam()], validate, servicesController.updateServiceCategory);
router.delete('/service-categories/:id', [idParam()], validate, servicesController.deleteServiceCategory);

// Services CRUD + Normalized Child Sub-Resources
router.get('/services', servicesController.listAdminServices);
router.get('/services/:id', [idParam()], validate, servicesController.getAdminService);
router.post(
  '/services',
  [
    body('title').trim().notEmpty().withMessage('Service title is required'),
    body().custom((v) => {
      const catId = Number(v.categoryId ?? v.category_id);
      if (!Number.isInteger(catId) || catId <= 0) throw new Error('Valid categoryId is required');
      if (!String(v.description || v.shortDescription || v.short_description || '').trim()) {
        throw new Error('description is required');
      }
      if (!String(v.overview || '').trim()) throw new Error('overview is required');
      return true;
    }),
  ],
  validate,
  servicesController.createService,
);
router.put('/services/:id', [idParam()], validate, servicesController.updateService);
router.delete('/services/:id', [idParam()], validate, servicesController.deleteService);

router.get('/services/:serviceId/deliverables', [idParam('serviceId')], validate, servicesController.listDeliverables);
router.post(
  '/services/:serviceId/deliverables',
  [
    idParam('serviceId'),
    body().custom((v) => {
      if (!String(v.text || v.itemText || v.item_text || '').trim()) {
        throw new Error('Deliverable text is required');
      }
      return true;
    }),
  ],
  validate,
  servicesController.createDeliverable,
);
router.put('/service-deliverables/:id', [idParam()], validate, servicesController.updateDeliverable);
router.delete('/service-deliverables/:id', [idParam()], validate, servicesController.deleteDeliverable);

router.get(
  '/services/:serviceId/ideal-audiences',
  [idParam('serviceId')],
  validate,
  servicesController.listIdealAudiences,
);
router.post(
  '/services/:serviceId/ideal-audiences',
  [
    idParam('serviceId'),
    body().custom((v) => {
      if (!String(v.label || v.audienceLabel || v.audience_label || '').trim()) {
        throw new Error('Audience label is required');
      }
      return true;
    }),
  ],
  validate,
  servicesController.createIdealAudience,
);
router.put('/service-ideal-audiences/:id', [idParam()], validate, servicesController.updateIdealAudience);
router.delete('/service-ideal-audiences/:id', [idParam()], validate, servicesController.deleteIdealAudience);

router.get('/services/:serviceId/process-steps', [idParam('serviceId')], validate, servicesController.listProcessSteps);
router.post(
  '/services/:serviceId/process-steps',
  [
    idParam('serviceId'),
    body('title').trim().notEmpty().withMessage('title is required'),
    body().custom((v) => {
      if (!String(v.step || v.stepNumber || v.step_number || '').trim()) throw new Error('step is required');
      if (!String(v.text || v.description || '').trim()) throw new Error('description is required');
      return true;
    }),
  ],
  validate,
  servicesController.createProcessStep,
);
router.put('/service-process-steps/:id', [idParam()], validate, servicesController.updateProcessStep);
router.delete('/service-process-steps/:id', [idParam()], validate, servicesController.deleteProcessStep);

// Blog Categories & Blogs CRUD
router.get('/blog-categories', blogsController.listBlogCategories);
router.post(
  '/blog-categories',
  [body('name').trim().notEmpty().withMessage('Category name is required')],
  validate,
  blogsController.createBlogCategory,
);
router.put('/blog-categories/:id', [idParam()], validate, blogsController.updateBlogCategory);
router.delete('/blog-categories/:id', [idParam()], validate, blogsController.deleteBlogCategory);

router.get('/blogs', blogsController.listAdminBlogs);
router.get('/blogs/:id', [idParam()], validate, blogsController.getAdminBlog);
router.post(
  '/blogs',
  [
    body('title').trim().notEmpty().withMessage('Blog title is required'),
    body('excerpt').trim().notEmpty().withMessage('Blog excerpt is required'),
    body().custom((v) => {
      const catId = Number(v.categoryId ?? v.category_id);
      if (!Number.isInteger(catId) || catId <= 0) throw new Error('Valid categoryId is required');
      if (!Array.isArray(v.content) || v.content.length === 0) {
        throw new Error('content array with at least one paragraph is required');
      }
      return true;
    }),
  ],
  validate,
  blogsController.createBlog,
);
router.put('/blogs/:id', [idParam()], validate, blogsController.updateBlog);
router.delete('/blogs/:id', [idParam()], validate, blogsController.deleteBlog);

// Testimonials
router.get('/testimonials', testimonialsController.listTestimonials);
router.post(
  '/testimonials',
  [
    body('quote').trim().notEmpty().withMessage('quote is required'),
    body().custom((v) => {
      if (!String(v.name || v.clientName || v.client_name || '').trim()) {
        throw new Error('Client name is required');
      }
      return true;
    }),
  ],
  validate,
  testimonialsController.createTestimonial,
);
router.put('/testimonials/:id', [idParam()], validate, testimonialsController.updateTestimonial);
router.delete('/testimonials/:id', [idParam()], validate, testimonialsController.deleteTestimonial);

// SEO Metadata
router.get('/seo', seoController.listAdminSeo);
router.put('/seo/:routeKey', seoController.upsertSeoByKey);

// Media Library
router.use('/media', mediaRoutes);

// Enquiries Management
router.get('/enquiries/contact', enquiriesController.listContactEnquiries);
router.get('/enquiries/contact/:id', [idParam()], validate, enquiriesController.getContactEnquiry);
router.patch(
  '/enquiries/contact/:id',
  [
    idParam(),
    body('status').optional().isIn(['new', 'in_review', 'resolved']).withMessage('Invalid contact status'),
  ],
  validate,
  enquiriesController.updateContactEnquiry,
);
router.delete('/enquiries/contact/:id', [idParam()], validate, enquiriesController.deleteContactEnquiry);

router.get('/enquiries/quote', enquiriesController.listQuoteEnquiries);
router.get('/enquiries/quote/:id', [idParam()], validate, enquiriesController.getQuoteEnquiry);
router.patch(
  '/enquiries/quote/:id',
  [
    idParam(),
    body('status').optional().isIn(['new', 'contacted', 'quoted', 'closed']).withMessage('Invalid quote status'),
  ],
  validate,
  enquiriesController.updateQuoteEnquiry,
);
router.delete('/enquiries/quote/:id', [idParam()], validate, enquiriesController.deleteQuoteEnquiry);

// NRI Enquiries & CMS Management
router.get('/nri/enquiries', nriController.listNriEnquiries);
router.get('/nri/enquiries/:id', [idParam()], validate, nriController.getNriEnquiry);
router.patch(
  '/nri/enquiries/:id',
  [
    idParam(),
    body('status')
      .optional()
      .isIn(['new', 'contacted', 'in_progress', 'completed', 'cancelled'])
      .withMessage('Invalid NRI enquiry status'),
  ],
  validate,
  nriController.updateNriEnquiry,
);
router.delete('/nri/enquiries/:id', [idParam()], validate, nriController.deleteNriEnquiry);

router.get('/nri/cms', nriController.getAdminNriCms);
router.put('/nri/sections', nriController.updateNriSections);
router.post('/nri/services', [body('title').trim().notEmpty()], validate, nriController.createNriService);
router.put('/nri/services/:id', [idParam()], validate, nriController.updateNriService);
router.delete('/nri/services/:id', [idParam()], validate, nriController.deleteNriService);
router.post(
  '/nri/faqs',
  [
    body('question').trim().notEmpty().withMessage('Question is required'),
    body('answer').trim().notEmpty().withMessage('Answer is required'),
  ],
  validate,
  nriController.createNriFaq,
);
router.put('/nri/faqs/:id', [idParam()], validate, nriController.updateNriFaq);
router.delete('/nri/faqs/:id', [idParam()], validate, nriController.deleteNriFaq);

// Partner With Us Enquiries
router.get('/enquiries/partner', partnerController.listPartnerEnquiries);
router.get('/enquiries/partner/:id', [idParam()], validate, partnerController.getPartnerEnquiry);
router.patch(
  '/enquiries/partner/:id',
  [
    idParam(),
    body('status')
      .optional()
      .isIn(['new', 'contacted', 'in_progress', 'partnered', 'closed'])
      .withMessage('Invalid partner enquiry status'),
    body('adminNotes').optional().isString(),
  ],
  validate,
  partnerController.updatePartnerEnquiry,
);
router.delete('/enquiries/partner/:id', [idParam()], validate, partnerController.deletePartnerEnquiry);

// Gallery CMS Management
router.get('/gallery', galleryController.listAdminGallery);
router.post(
  '/gallery',
  [
    body('title').trim().isLength({ min: 1, max: 160 }).withMessage('Title is required'),
    body('imagePath').optional().trim(),
    body('image_path').optional().trim(),
    body().custom((val) => {
      if (!String(val.imagePath || val.image_path || '').trim()) {
        throw new Error('Image path is required');
      }
      return true;
    }),
  ],
  validate,
  galleryController.createGalleryItem,
);
router.put('/gallery/:id', [idParam()], validate, galleryController.updateGalleryItem);
router.delete('/gallery/:id', [idParam()], validate, galleryController.deleteGalleryItem);

module.exports = router;
