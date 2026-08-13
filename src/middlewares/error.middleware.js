import { config } from '../config/index.js';
import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';
import { formatError } from '../utils/data.formatter.utils.js';
import { logger } from '../utils/logger.utils.js';

export const errorMiddleware = (err, req, res, next) => {
  logger.error(err.message, {
    requestId: req.id,
    path: req.path,
    method: req.method,
    stack: config.isProduction ? undefined : err.stack
  });

  if (err instanceof AppError) {
    return res.status(err.statusCode).json(
      formatError(err.code, err.message)
    );
  }

  const isZodError = err.name === 'ZodError';
  if (isZodError) {
    return res.status(STATUS.BAD_REQUEST).json(
      formatError(ERRORS.VALIDATION_ERROR, 'Validation error')
    );
  }

  return res.status(STATUS.INTERNAL_SERVER_ERROR).json(
    formatError(
      ERRORS.INTERNAL_ERROR,
      config.isProduction ? 'Internal server error' : err.message
    )
  );
};
