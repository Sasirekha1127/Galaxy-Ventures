const express = require('express');
const { body } = require('express-validator');
const publicController = require('../controllers/public.controller');
const enquiriesController = require('../controllers/enquiries.controller');
const nriController = require('../controllers/nri.controller');
const galleryController = require('../controllers/gallery.controller');
const partnerController = require('../controllers/partner.controller');
const seoController = require('../controllers/seo.controller');
const { enquiryLimiter } = require('../middleware/rateLimiters');
const validate = require('../middleware/validate');

const router = express.Router();

// Bootstrap & global site configuration
router.get('/bootstrap', publicController.getBootstrap);
router.get('/settings', publicController.getSettings);
router.get('/navigation', publicController.getNavigation);
router.get('/socials', publicController.getSocials);

// Home page CMS
router.get('/home', publicController.getHomePage);
router.get('/home/hero-slides', publicController.getHeroSlides);
router.get('/home/reveal-slides', publicController.getRevealSlides);
router.get('/home/how-it-works', publicController.getHowItWorks);
router.get('/home/why-choose-us', publicController.getWhyChooseUs);
router.get('/testimonials', publicController.getTestimonials);

// About page CMS
router.get('/about', publicController.getAboutPage);
router.get('/about/mission-pillars', publicController.getMissionPillars);
router.get('/about/work-steps', publicController.getWorkSteps);

// NRI services page CMS
router.get('/nri', nriController.getNriPage);

// Gallery CMS
router.get('/gallery', galleryController.getPublicGallery);

// Services
router.get('/services/overview', publicController.getServicesOverview);
router.get('/services/categories', publicController.getServiceCategories);
router.get('/services', publicController.getServices);
router.get('/services/:slug', publicController.getServiceBySlug);

// Blogs
router.get('/blogs/categories', publicController.getBlogCategories);
router.get('/blogs', publicController.getBlogs);
router.get('/blogs/:slug', publicController.getBlogBySlug);

// SEO & Crawler endpoints
router.get('/seo', seoController.getAllPublicSeo);
router.get('/seo/:routeKey', seoController.getPublicSeoByKey);
router.get('/sitemap.xml', seoController.getSitemapXml);
router.get('/robots.txt', seoController.getRobotsTxt);

// Enquiry submissions
const contactValidation = [
  body('name').trim().isLength({ min: 2, max: 150 }).withMessage('Full name is required (min 2 chars)'),
  body('phone')
    .trim()
    .isLength({ min: 6, max: 40 })
    .matches(/^[0-9+\-\s()]{6,40}$/)
    .withMessage('Valid phone number is required'),
  body('email').optional({ values: 'falsy' }).trim().isEmail().withMessage('Valid email is required'),
  body().custom((val) => {
    const svc = String(val.service || val.service_name || '').trim();
    if (!svc) throw new Error('Service selection is required');
    if (svc === 'Others' && !String(val.customService || val.custom_service || '').trim()) {
      throw new Error('Please specify the custom service');
    }
    return true;
  }),
  body('message').optional({ values: 'falsy' }).isString().isLength({ max: 4000 }),
];

router.post(
  '/enquiries/contact',
  enquiryLimiter,
  contactValidation,
  validate,
  enquiriesController.submitContactEnquiry,
);

router.post(
  '/enquiries/quote',
  enquiryLimiter,
  [
    ...contactValidation,
    body('district').trim().isLength({ min: 2, max: 120 }).withMessage('District is required'),
    body('city').trim().isLength({ min: 2, max: 120 }).withMessage('City is required'),
  ],
  validate,
  enquiriesController.submitQuoteEnquiry,
);

router.post(
  '/enquiries/nri',
  enquiryLimiter,
  [
    body('fullName').trim().isLength({ min: 2, max: 150 }).withMessage('Full name is required (min 2 chars)'),
    body('email').trim().isEmail().withMessage('Valid email address is required'),
    body('countryOfResidence')
      .trim()
      .isLength({ min: 2, max: 120 })
      .withMessage('Country of residence is required'),
    body('whatsappNumber')
      .trim()
      .isLength({ min: 7, max: 50 })
      .matches(/^\+[0-9]{1,4}[\s\-()0-9]{6,25}$/)
      .withMessage('Valid WhatsApp number with country code is required'),
    body('propertyLocation')
      .trim()
      .isLength({ min: 2, max: 255 })
      .withMessage('Property location in India is required'),
    body('propertyType').trim().notEmpty().withMessage('Property type is required'),
    body('propertySize').optional({ values: 'falsy' }).trim().isLength({ max: 120 }),
    body('requiredService').trim().notEmpty().withMessage('Required service is required'),
    body('message').optional({ values: 'falsy' }).isString().isLength({ max: 4000 }),
  ],
  validate,
  nriController.submitNriEnquiry,
);

router.post(
  '/enquiries/partner',
  enquiryLimiter,
  [
    body('fullName').trim().isLength({ min: 2, max: 150 }).withMessage('Full name is required (min 2 chars)'),
    body('email').trim().isEmail().withMessage('Valid email address is required'),
    body('phone')
      .trim()
      .isLength({ min: 7, max: 50 })
      .matches(/^\+[0-9]{1,4}[\s\-()0-9]{6,25}$/)
      .withMessage('Phone number with country code is required (e.g. +91 9876543210)'),
    body('hasCurrentBusiness').isBoolean().withMessage('Please select Yes or No for current business'),
    body().custom((v) => {
      if (v.hasCurrentBusiness === true || v.hasCurrentBusiness === 'true' || v.hasCurrentBusiness === 1) {
        if (!String(v.businessName || v.business_name || '').trim()) {
          throw new Error('Business name is required when you currently run a business');
        }
        if (!String(v.businessBrief || v.business_brief || '').trim()) {
          throw new Error('Business brief is required when you currently run a business');
        }
      }
      return true;
    }),
    body('preferredDate')
      .trim()
      .matches(/^\d{4}-\d{2}-\d{2}$/)
      .custom((v) => !Number.isNaN(new Date(`${v}T00:00:00`).getTime()))
      .withMessage('Valid convenient date is required'),
    body('preferredTime')
      .trim()
      .matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/)
      .withMessage('Valid convenient time is required'),
  ],
  validate,
  partnerController.submitPartnerEnquiry,
);

module.exports = router;
