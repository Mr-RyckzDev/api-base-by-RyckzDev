import rateLimit from 'express-rate-limit';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';

export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    error: {
      message: 'Too many requests, please try again later.',
      code: ERRORS.INTERNAL_ERROR,
      status: STATUS.TOO_MANY_REQUESTS
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    error: {
      message: 'Too many login attempts, please try again later.',
      code: ERRORS.UNAUTHORIZED,
      status: STATUS.TOO_MANY_REQUESTS
    }
  },
  standardHeaders: true,
  legacyHeaders: false,
});
