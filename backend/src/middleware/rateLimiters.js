const rateLimit = require('express-rate-limit');
const { sendError } = require('../utils/apiResponse');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    sendError(res, { statusCode: 429, message: 'Too many requests. Please try again later.' }),
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    sendError(res, {
      statusCode: 429,
      message: 'Too many login attempts. Please wait 15 minutes and try again.',
    }),
});

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    sendError(res, {
      statusCode: 429,
      message: 'Too many enquiry submissions. Please try again shortly.',
    }),
});

module.exports = {
  apiLimiter,
  authLimiter,
  enquiryLimiter,
};
