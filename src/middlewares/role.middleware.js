import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';

export const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new AppError('Access denied', ERRORS.FORBIDDEN, STATUS.FORBIDDEN));
    }
    next();
  };
};
