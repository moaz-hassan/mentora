import { rateLimit } from 'express-rate-limit';

const isProd = process.env.NODE_ENV === 'production';
const maxRequests =
  Number(process.env.RATE_LIMIT_GENERAL_MAX) || (isProd ? 1000 : 5000);

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: maxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  handler: (req, res, next, options) => {
    res.status(429).json(options.message);
  },
});
