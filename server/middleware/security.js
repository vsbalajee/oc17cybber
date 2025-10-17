const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const sanitizeHtml = require('sanitize-html');
const logger = require('../logger');
require('dotenv').config();

function securityHeaders() {
  // Strong security headers via helmet; CSP is conservative but allows frontend assets.
  return helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https:'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https:'],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'", 'https:'],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"]
      }
    },
    dnsPrefetchControl: { allow: false },
    frameguard: { action: 'deny' },
    hsts: { maxAge: 63072000, includeSubDomains: true, preload: true },
    hidePoweredBy: true
  });
}

function corsMiddleware() {
  // Build allow list from env
  const defaultOrigins = (process.env.ALLOWED_ORIGINS || process.env.SITE_URL || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  const corsOptions = {
    origin: function (origin, callback) {
      // allow requests with no origin (e.g., curl, mobile apps)
      if (!origin) return callback(null, true);
      if (defaultOrigins.includes(origin)) return callback(null, true);
      logger.warn('Blocked CORS request from origin: %s', origin);
      return callback(new Error('CORS policy: This origin is not allowed'), false);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    preflightContinue: false,
    optionsSuccessStatus: 204
  };

  return cors(corsOptions);
}

function createRateLimiter() {
  const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10); // default 15m
  const max = parseInt(process.env.RATE_LIMIT_MAX || '100', 10);

  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({ error: 'Too many requests, please try again later.' });
    }
  });
}

function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const out = Array.isArray(obj) ? [] : {};
  for (const k of Object.keys(obj)) {
    const v = obj[k];
    if (typeof v === 'string') {
      out[k] = sanitizeHtml(v, {
        allowedTags: [],
        allowedAttributes: {}
      }).trim();
    } else if (typeof v === 'object') {
      out[k] = sanitizeObject(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function sanitizeRequestMiddleware(req, res, next) {
  if (req.body) req.body = sanitizeObject(req.body);
  if (req.query) req.query = sanitizeObject(req.query);
  next();
}

module.exports = {
  securityHeaders,
  corsMiddleware,
  createRateLimiter,
  sanitizeRequestMiddleware
};
