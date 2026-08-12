import { AppError } from '../errors/app.error.js';
import { ERRORS } from '../errors/error.codes.js';
import { STATUS } from '../errors/status.codes.js';
import { formatError } from '../utils/data.formatter.utils.js';
import { logger } from '../utils/logger/logger.js';
import { config } from '../config/index.js';

export const errorMiddleware = (err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json(
      formatError(err.code, err.message)
    );
  }

  logger.error(err.message, err.stack);

  return res.status(STATUS.INTERNAL_SERVER_ERROR).json(
    formatError(
      ERRORS.INTERNAL_ERROR,
      config.isProduction ? 'Internal server error' : err.message
    )
  );
};
